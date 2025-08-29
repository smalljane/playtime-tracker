import { NextApiRequest, NextApiResponse } from "next";
import nodemailer from "nodemailer";

interface PlaySession {
    start: number;
    end?: number;
}

const playSessions: Record<string, PlaySession[]> = {}; // Store play sessions temporarily

export default function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "POST") return res.status(405).json({ message: "Method Not Allowed" });

    const { userId, action, timestamp } = req.body;
    console.log(userId, action, timestamp); 
    
    if (!playSessions[userId]) playSessions[userId] = [];

    if (action === "start") {
        playSessions[userId].push({ start: timestamp });
        sendStartEmailNotification(userId, timestamp);
    } else if (action === "stop") {
        const session = playSessions[userId].find(s => !s.end);
        if (session) {
            session.end = timestamp;
            sendEmailNotification(userId, session.start, session.end ?? Date.now());
        }
    }

    res.json({ message: "Playtime logged", data: playSessions[userId] });
}

function sendStartEmailNotification(userId: string, timestamp: number) {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: process.env.USER_EMAIL, pass: process.env.EMAIL_PASS }
    });
    
    const mailOptions = {
        from: process.env.USER_EMAIL,
        to: process.env.USER_EMAIL,
        subject: `${userId} Started Playing`,
        text: `${userId} started playing at ${new Date(timestamp).toLocaleString()}.`
    };

    transporter.sendMail(mailOptions, (err, info) => {
        if (err) console.log(err);
        else console.log("Start email sent: " + info.response);
    });
}

function sendEmailNotification(userId: string, start: number, end: number) {
    const playtime = Math.round((end - start) / 60000);

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: process.env.USER_EMAIL, pass: process.env.EMAIL_PASS }
    });
    

    // send email when user stopped playing
    const mailOptions = {
        from: process.env.USER_EMAIL,
        to: process.env.USER_EMAIL,
        subject: `User ${userId} Stopped Playing`,
        text: `User ${userId} played for ${playtime} minutes.`
    };

    transporter.sendMail(mailOptions, (err, info) => {
        if (err) console.log(err);
        else console.log("Email sent: " + info.response);
    });
}