const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const prisma = require('../../Module/PrismaConnector.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName("checkuser")
        .setDescription("ตรวจสอบข้อมูลผู้ใช้")
        .setDefaultMemberPermissions(0x8)

        .addUserOption(opt =>
            opt.setName("user")
                .setDescription("เลือกผู้ใช้ที่อยากตรวจสอบข้อมูลได้เลยค่ะ")
                .setRequired(true)
        ),

    async execute(interaction) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        try {
            const UserOption = interaction.options.getUser("user");
            const UserIdOption = UserOption.id

            const KeyDataObject = await prisma.keysDataBase.findFirst({
                where: { discordId: UserIdOption }
            });

            if (!KeyDataObject) {
                return interaction.editReply({
                    content: `<@${UserIdOption}> ผู้ใช้คนนี้คาดว่าไม่น่ามีคีย์ในระบบนะคะ`
                });
            }

            return interaction.editReply({
                content: `คีย์: ${KeyDataObject.key}\nสถานะ: ${KeyDataObject.activated ? "ถูกใช้งานแล้ว" : "ยังไม่ถูกใช้งาน"}\nระยะเวลา: ${KeyDataObject.expiresduration === "-1" ? "ถาวร" : KeyDataObject.expiresduration}\nหมดอายุ: ${KeyDataObject.expiredAt ? KeyDataObject.expiredAt.toLocaleString() : "ไม่มีข้อมูล"}`
            });

        } catch (error) {
            console.log(error);
            await interaction.editReply({
                content: "ขออภัยด้วยค่ะ ฉันพบปัญหาระหว่างการทํางานโปรดแจ้งผู้ดูแลให้ฉันทีนะค่ะ."
            });
        }
    }
};