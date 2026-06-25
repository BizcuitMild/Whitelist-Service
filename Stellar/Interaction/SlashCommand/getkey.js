const { SlashCommandBuilder, MessageFlags, AttachmentBuilder } = require("discord.js");
const prisma = require('../../Module/PrismaConnector.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName("getkey")
        .setDescription("รับคีย์ทั้งหมดที่ยังไม่ได้ใช้ค่ะ")
        .setDefaultMemberPermissions(0x8),

    async execute(interaction) {
        await interaction.deferReply({ flags : MessageFlags.Ephemeral})

        try {

            const UnUsedKeyData = await prisma.keysDataBase.findMany({
                where: { 
                    activated: false
                }
            });
        
            if (UnUsedKeyData.length === 0) return interaction.editReply({ content: "ไม่พบคีย์ที่ไม่ได้ใช้เลยค่ะ." });

            const buffer = Buffer.from(UnUsedKeyData.map(k => k.key).join('\n'), 'utf-8');
            const file = new AttachmentBuilder(buffer, { name: "unused_keys_pig_hub.txt" });

            return interaction.editReply({
                content: `นี้คีย์ของคุณที่ยังไม่ได้ใช้ค่ะ จํานวน **${UnUsedKeyData.length}** คีย์.`,
                files: [file]
            });

        } catch (error) {
            console.log(error);
            await interaction.editReply({
                content: "ขออภัยด้วยค่ะ ฉันพบปัญหาระหว่างการทํางานโปรดแจ้งผู้ดูแลให้ฉันทีนะค่ะ."
            });
        }
    }
};