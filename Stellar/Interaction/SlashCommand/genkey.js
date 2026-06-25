const { SlashCommandBuilder, MessageFlags, AttachmentBuilder } = require("discord.js");
const prisma = require('../../Module/PrismaConnector.js');
const Library = require('../../Module/Library.js')

module.exports = {
    data: new SlashCommandBuilder()
        .setName("genkey")
        .setDescription("สร้างคีย์ตามจํานวนที่อยากได้ค่ะ")
        .setDefaultMemberPermissions(0x8)

        .addNumberOption(opt =>
            opt.setName("quality")
                .setDescription("จำนวนคีย์ค่ะ")
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(200)
        )

        .addStringOption(opt =>
            opt.setName("duration")
                .setDescription("ระยะเวลาคีย์ค่ะ (1s,1m,1d,1mo,1y) ถาวรคือ -1 ค่ะ")
                .setRequired(true)
        ),

    async execute(interaction) {
        await interaction.deferReply({ flags : MessageFlags.Ephemeral });

        try {
            const quality = interaction.options.getNumber("quality");
            const duration = interaction.options.getString("duration");

            if (!Library.FormatCheck(duration)) return interaction.editReply({ content: "ขอโทษค่ะระยะเวลา ไม่สามารถเอามาคํานวณได้." });

            const rows = Array.from({ length: quality }, () => ({
                key: Library.GenerateStringId(30),
                activated: false,
                discordId: null,
                hwid: null,
                Blacklist: false,
                expiresduration: duration,
                canresethwidat: new Date(),
                expiredAt: null,
            }));

            await prisma.keysDataBase.createMany({ data: rows });

            const buffer = Buffer.from(rows.map(r => r.key).join("\n"), "utf-8");
            const file_key = new AttachmentBuilder(buffer, { name: `${Library.GenerateStringId(13)}.txt` });

            return interaction.editReply({
                content: `คีย์ของคุณสร้างสําเร็จแล้วค่ะ ระยะของคีย์: **${duration === "-1" ? "ถาวร" : duration}**`,
                files: [file_key]
            });

        } catch (error) {
            console.log(error);
            await interaction.editReply({
                content: "ขออภัยด้วยค่ะ ฉันพบปัญหาระหว่างการทํางานโปรดแจ้งผู้ดูแลให้ฉันทีนะค่ะ."
            });
        }
    }
};