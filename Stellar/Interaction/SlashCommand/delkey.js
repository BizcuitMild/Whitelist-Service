const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const prisma = require('../../Module/PrismaConnector.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName("delkey")
        .setDescription("ลบคีย์ที่คุณใส่ค่ะ.")
        .setDefaultMemberPermissions(0x8)

        .addStringOption(opt =>
            opt.setName("keys")
                .setDescription("ใส่คีย์ที่อยากลบได้เลยค่ะ.")
                .setRequired(true)
                .setMaxLength(30)
        ),

    async execute(interaction) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        try {
            const KeyOption = interaction.options.getString("keys");

            const KeyDataObject = await prisma.keysDataBase.findUnique({
                where: { key: KeyOption }
            });

            if (!KeyDataObject) {
                return interaction.editReply({
                    content: "ไม่พบคีย์นี้ในระบบค่ะ"
                });
            }

            await prisma.keysDataBase.delete({
                where: { key: KeyOption }
            });

            return interaction.editReply({
                content: `ลบคีย์สำเร็จแล้วค่ะ`
            });

        } catch (error) {
            console.log(error);
            await interaction.editReply({
                content: "ขออภัยด้วยค่ะ ฉันพบปัญหาระหว่างการทํางานโปรดแจ้งผู้ดูแลให้ฉันทีนะค่ะ."
            });
        }
    }
};