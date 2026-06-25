require("dotenv").config({ path: require('path').join(__dirname,'..', '.env') });

const { Client, GatewayIntentBits, Partials, Collection, MessageFlags, ActivityType } = require("discord.js");
const DeploySlashCommand = require('./Deploy/Slash.js')
const colors = require("colors")
const path = require('node:path')
const fs = require('fs')
const CommandAllowUser = ['705465600348258375','1516228559411089608']
const prefix = "s!"
const InviteLinkPattern = /(?:https?:\/\/)?(?:www\.)?(?:discord\.gg|discord\.com\/invite|discordapp\.com\/invite)\/([a-zA-Z0-9\-_]+)/gi;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,         
    GatewayIntentBits.GuildMessages,   
    GatewayIntentBits.MessageContent,  
    GatewayIntentBits.GuildMembers    
  ],
  partials: [
    Partials.Channel
  ]
});

client.commands = new Collection()
client.buttons = new Collection()
client.modal = new Collection()
client.prefix = new Collection()

function log(text, color) {
    let d = new Date(),
        h = d.getHours(),
        m = d.getMinutes(),
        ap = "AM"
    if (h > 12) { h -= 12; ap = "PM" }
    if (m < 10) { m = "0" + m }
    const time = h + ":" + m + " " + ap 

    if (typeof color === "undefined") {
        console.log(colors.grey(time) + " : " + text)
    } else {
        console.log(colors.grey(time) + " : " + colors[color](text))
    }
}

client.on("messageCreate", async (message) => {
    if (message.author.bot) return;
    if (!message.guild) return;

    if (message.content.startsWith(prefix)) {
        const args = message.content.slice(prefix.length).trim().split(/ +/);
        const commandName = args.shift().toLowerCase();
        const CommandDataObject = client.prefix.get(commandName);
        if (!CommandDataObject) return;

        try {
            log(`${message.author.tag} used ${prefix}${commandName} at ${message.guild.name}`, "gray");
            await CommandDataObject.Callback(message,args)
        } catch (err) {
            console.log(err)
            return;
        }
    } 

    if (InviteLinkPattern.test(message.content)) {
        try {
            const Channel = await message.guild.channels.fetch(message.channelId);
            if (!Channel) return;

            if (message.member.permissions.has("Administrator")) { return; }

            if (!Channel.permissionsFor(client.user).has("ManageMessages")) {
                return log("Bot cant delete message sad :(", "red");
            }

            await message.delete();

            const reply = await Channel.send({
                content: `${message.author} ขอโทษค่ะ... ♪ แต่เซิฟเวอร์นี้ไม่อนุญาตให้ส่งลิ้งเชิญนะค่ะ เอ่อ... ฉันต้องลงโทษคุณด้วยการหมดเวลา 2 นาทีค่ะ เพื่อให้ทุกคนปฏิบัติตามกฎ ขอโทษจริง ๆ นะ...`
            });

            setTimeout(() => reply.delete().catch(() => {}), 5000);

            await message.member.timeout(2 * 60 * 1000, "ส่งลิ้งเชิญในเซิฟเวอร์");
        } catch (err) {
            console.log(err)
            return;
        }
    }

    if (message.content.toLowerCase().includes("check my bio")) {
        try {
            const Channel = await message.guild.channels.fetch(message.channelId);
            if (!Channel) return;

            if (!Channel.permissionsFor(client.user).has("ManageMessages")) {
                return log("Bot cant delete message sad :(", "red");
            }

            await message.delete();

            const reply = await Channel.send({
                content: `${message.author} ขอโทษค่ะ... ♪ แต่เพื่อป้องกันการโจรกรรมข้อมูลของคุณ ฉันต้องลบข้อความที่คุณส่งมานะค่ะ...`
            });

            setTimeout(() => reply.delete().catch(() => {}), 5000);
        } catch (err) {
            console.log(err)
            return;
        }
    }

    const attachments = message.attachments;

    if (attachments.size > 0) {
        const validNames = ["1.jpg", "2.jpg", "3.jpg", "4.jpg"];

        const allMatch =
            attachments.size === 4 &&
            [...attachments.values()].every(file =>
                validNames.includes(file.name.toLowerCase())
            );

        if (allMatch) {
            try {
                const Channel = await message.guild.channels.fetch(message.channelId);
                if (!Channel) return;

                if (!Channel.permissionsFor(client.user).has("ManageMessages")) {
                    return log("Bot cant delete image message sad :(", "red");
                }

                await message.delete().catch(() => {});

                const reply = await Channel.send({
                    content: `${message.author} ขอโทษค่ะแต่เพื่อป้องกันการ Scam เลยต้องลบรูปที่คุณส่งมานะค่ะ.. ♪`
                });

                setTimeout(() => reply.delete().catch(() => {}), 5000);
            } catch (err) {
                console.log(err);
            }
        }
    }
})  

client.on("interactionCreate", async (interaction) => {
    if (interaction.isChatInputCommand()) {
        const CommandDataObject = client.commands.get(interaction.commandName);
        if (!CommandDataObject) return;

        if (!interaction.member || !interaction.appPermissions.has("ViewChannel")) {
            if (interaction.replied || interaction.deferred) {
                await interaction.editReply({ content: "ขอโทษค่ะ คุณสามารถใช้คําสั่งได้แค่ใน Server เท่านั้น." });
            } else {
                await interaction.reply({ content: "ขอโทษค่ะ คุณสามารถใช้คําสั่งได้แค่ใน Server เท่านั้น.", flags: MessageFlags.Ephemeral });
            }
            return;
        }

        if (!CommandAllowUser.includes(interaction.user.id)) {
            if (interaction.replied || interaction.deferred) {
                await interaction.editReply({ content: "ขอโทษค่ะ คุณไม่มีสิทธ์ใช้คําสั่งนี้." });
            } else {
                await interaction.reply({ content: "ขอโทษค่ะ คุณไม่มีสิทธ์ใช้คําสั่งนี้.", flags: MessageFlags.Ephemeral });
            }
            return;
        }

        try {
            log(`${interaction.user.tag} used /${interaction.commandName} at ${interaction.guild.name}`, "gray");
            await CommandDataObject.execute(interaction);
        } catch (err) {
            log(`A error occurred.`,'red')
            console.log(err)
            return;
        }
    } 

    if (interaction.isButton()) {
        try {
            const CommandDataObject = client.buttons.get(interaction.customId);
            if (!CommandDataObject) return;

            log(`${interaction.user.tag} press ${interaction.customId} at ${interaction.guild.name}`, "gray");
            await CommandDataObject.Callback(interaction)
        } catch (err) {
            console.log(err)
        }
    }


    if (interaction.isModalSubmit()) {
        try {
            const CommandDataObject = client.modal.get(interaction.customId);
            if (!CommandDataObject) return;

            log(`${interaction.user.tag} press modal ${interaction.customId} at ${interaction.guild.name}`, "gray");
            await CommandDataObject.Callback(interaction)
        } catch (err) {
            console.log(err)
        }
    }
})

client.on("clientReady", () => {
    log(`Logged in as ${client.user.tag} Successfully !`, "green")
    log('Hi, Is there anything I can help you with?','green')
    client.user.setPresence({ 
        activities: [{ 
            name: 'มีอะไรให้รับใช้มั้ยคะ.', 
            type: ActivityType.Listening 
        }], 
        status: 'mobileonline' 
    });
})

DeploySlashCommand(log)

const ButtonFolder = path.join(__dirname, 'Interaction/Button');
const ButtonFile = fs.readdirSync(ButtonFolder).filter(file => file.endsWith('.js'));
for (const file of ButtonFile) {
    const filePath = path.join(ButtonFolder, file);
    const command = require(filePath);
    client.buttons.set(command.CustomId, command);
}

const ModalFolder = path.join(__dirname, 'Interaction/Modal');
const ModalFile = fs.readdirSync(ModalFolder).filter(file => file.endsWith('.js'));
for (const file of ModalFile) {
    const filePath = path.join(ModalFolder, file);
    const command = require(filePath);
    client.modal.set(command.CustomId, command);
}

const PrefixFolder = path.join(__dirname, 'Interaction/Prefix');
const PrefixFile = fs.readdirSync(PrefixFolder).filter(file => file.endsWith('.js'));
for (const file of PrefixFile) {
    const filePath = path.join(PrefixFolder, file);
    const command = require(filePath);
    client.prefix.set(command.Name, command);
}

const SlashCommandFolder = path.join(__dirname, 'Interaction/SlashCommand');
const SlashCommandFile = fs.readdirSync(SlashCommandFolder).filter(file => file.endsWith('.js'));
for (const file of SlashCommandFile) {
    const filePath = path.join(SlashCommandFolder, file);
    const command = require(filePath);
    client.commands.set(command.data.name, command);
}

client.login(process.env.TOKENBOT)