"use strict";

const express = require('express');
const { PrismaClient } = require('@prisma/client');
const encrypt = require('./encrypt.js')
const rateLimit = require('express-rate-limit');

const app = express();
const prisma = new PrismaClient();
const port = 3000;

const RateLimit = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 80,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        return res.status(429).json({
            success: false,
            message: "RATE_LIMIT_DETECT"
        });
    }
});

app.use(RateLimit)
app.use(express.json({ limit: '16kb' }));
app.set('trust proxy', 1);

app.post('/api/check_key', async (req, res) => {
    try {
        const {Key, DiscordId, Rng1, Rng2, Rng3, Rng4, Rng5} = req.body;
        const { g, j, t, n } = req.query;

        if (!n || typeof n !== 'string' || !n.trim()) {
            return res.status(400).json({ success: false, message: "MISSING_N", text: "Missing Name Data" });
        }

        if (!g || typeof g !== 'string' || !g.trim()) {
            return res.status(400).json({ success: false, message: "MISSING_G", text: "Missing Game Name Data." });
        }

        if (!j || typeof j !== 'string' || !j.trim()) {
            return res.status(400).json({ success: false, message: "MISSING_J", text: "Missing Jobid Data." });
        }

        if (!t || typeof t !== 'string' || !t.trim()) {
            return res.status(400).json({ success: false, message: "MISSING_T", text: "Missing TimeStamp Data." });
        }

        if (!Key || typeof Key !== 'string' || !Key.trim()) {
            return res.status(400).json({ success: false, message: "KEYS_NOT_VALID", text: "Key not vaild, Please check again." });
        }

        if (!DiscordId || typeof DiscordId !== 'string' || !DiscordId.trim()) {
            return res.status(400).json({ success: false, message: "DISCORD_ID_NOT_VALID", text: "DiscordId Not valid, Please check again."});
        }

        const fingerprintEntry = Object.entries(req.headers).find(([k]) =>
            k.includes("fingerprint")
        );

        const fingerprint = fingerprintEntry?.[1];
        if (!fingerprint) {
            return res.status(400).json({ success: false, message: "MISS_FINGERPRINT", text: "Missing Hwid, Maybe your executor not support." });
        }

        const ta = encrypt.decrypt(t);
        const timestamp = Number(ta);
        if (isNaN(timestamp)) {
            return res.status(400).json({ success: false, message: "INVALID_TIMESTAMP", text: "Timestamp wrong type." });
        }

        if (Math.abs(Date.now() - timestamp) > 30 * 1000) {
            return res.status(400).json({ success: false, message: "TIMESTAMP_EXPIRED", text: "Timezone error or Slowy Internet." });
        }

        const newFirstValue = (Rng1 * 2) - 32;
        const newSecondValue = (Rng2 * 5) + 256;
        const newThirdValue = (newFirstValue * 3) + (newSecondValue - 64) + (Rng3 * 2);
        const newFourthValue = (newSecondValue * 2) - (newFirstValue + 128) + (Rng4 / 2);
        const newFifthValue = (newThirdValue + newFourthValue + Rng5) * 4 - 512;

        const KeyDecrypted = encrypt.decrypt(Key);
        const DiscordIdDecrypted = encrypt.decrypt(DiscordId);

        const DataKey = await prisma.keysDataBase.findFirst({
            where: { key: KeyDecrypted, discordId: DiscordIdDecrypted, activated: true}
        });

        if (!DataKey)
            return res.status(404).json({ success: false, message: "KEYS_NOT_FOUND", text: "Key not found, Please check again." });

        if (DataKey.expiredAt && DataKey.expiredAt < new Date()) {
            await prisma.keysDataBase.delete({ where: { key: DataKey.key } });
            return res.status(404).json({ success: false, message: "KEYS_EXPIRED", text: "Your key is expired." });
        }

        if (DataKey.hwid && DataKey.hwid !== fingerprint) {
            return res.status(403).json({ success: false, message: "HWID_MISMATCH", text: "Hwid missmatch." });
        }

        await prisma.keysDataBase.update({
            where: { id: DataKey.id },
            data: { hwid: fingerprint }
        });

        (async () => {
            try {
                const ga = encrypt.decrypt(g);
                const ja = encrypt.decrypt(j);
                const na = encrypt.decrypt(n);

                fetch(process.env.WEBHOOK_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        embeds: [{
                            title: "Executed Logged",
                            description: `[\`🔑\`] Key: **${DataKey.key}**\n[\`💻\`] HWID: **${fingerprint}**\n[\`👤\`] Discord ID: **${DataKey.discordId}**\n[\`🗺️\`] Map: **${ga}**\n[\`📕\`] JobId: **${ja}**\n[\`🧖‍♀️\`] Name Player: **${na}**`,
                            color: 0x00FF00,
                            footer: {
                                text: "Luasync Service - Whitelist Service Custom Built By Samild.",
                            }
                        }],
                    })
                }).catch(e => console.error('Webhook error:', e));
            } catch (e) {
                console.error(e);
            }
        })();

        const Exp = Math.floor(Date.now() / 1000) + 30; 

        const TokenPayload = `${DataKey.key}:${DataKey.discordId}:${Exp}`;
        const Token = encrypt.encrypt(TokenPayload);

        const SignaturePayload = `${DataKey.key}:${DataKey.discordId}:${Exp}:${newFirstValue}:${newSecondValue}:${newThirdValue}:${newFourthValue}:${newFifthValue}`;
        const Signature = encrypt.encrypt(SignaturePayload);

        return res.json({ success: true, message: "KEY_VALID", Rng: newFirstValue, Rng2: newSecondValue, Rng3: newThirdValue, Rng4: newFourthValue, Rng5: newFifthValue, st: Exp, text: 'The provided key is valid.', sig: Signature, token: Token });

    } catch (err) {
        console.log(err)
        return res.status(500).json({ success: false, message: "INTERNAL_SERVER_ERROR", text: "Server Error" });
    }
})

app.listen(port, () => {
    console.log(`http://localhost:${port}`);
});