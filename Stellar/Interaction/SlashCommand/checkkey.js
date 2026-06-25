const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const prisma = require('../../Module/PrismaConnector.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName("checkkey")
        .setDescription("ตรวจสอบข้อมูลคีย์ที่คุณใส่มาค่ะ.")
        .setDefaultMemberPermissions(0x8)

        .addStringOption(opt =>
            opt.setName("keys")
                .setDescription("ใส่คีย์ที่อยากตรวจสอบได้เลยค่ะ.")
                .setRequired(true)
                .setMaxLength(30)
        ),

    async execute(interaction) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        try {
            const KeyOption = interaction.options.getString("keys");

            const KeyDataObject = await prisma.keysDataBase.findFirst({
                where: { key: KeyOption }
            });

            if (!KeyDataObject) {
                return interaction.editReply({
                    content: "ไม่พบคีย์นี้ในระบบค่ะ"
                });
            }

            return interaction.editReply({
                content: `คนที่ใช้ <@${KeyDataObject.discordId}> \nคีย์: ${KeyDataObject.key}\nสถานะ: ${KeyDataObject.activated ? "ถูกใช้งานแล้ว" : "ยังไม่ถูกใช้งาน"}\nระยะเวลา: ${KeyDataObject.expiresduration === "-1" ? "ถาวร" : KeyDataObject.expiresduration}\nหมดอายุ: ${KeyDataObject.expiredAt ? KeyDataObject.expiredAt.toLocaleString() : "ไม่มีข้อมูล"}`
            });

        } catch (error) {
            console.log(error);
            await interaction.editReply({
                content: "ขออภัยด้วยค่ะ ฉันพบปัญหาระหว่างการทํางานโปรดแจ้งผู้ดูแลให้ฉันทีนะค่ะ."
            });
        }
    }
};