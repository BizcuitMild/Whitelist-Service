const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const prisma = require('../../Module/PrismaConnector.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName("force-resethwid")
        .setDescription("Reset hwid ให้ผู้ใช้ที่คุณเลือกค่ะ.")
        .setDefaultMemberPermissions(0x8)

        .addUserOption(opt =>
            opt.setName("user")
                .setDescription("เลือกผู้ใช้ที่อยาก Reset Hwid ให้ค่ะ")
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
                    content: `<@${UserIdOption}> ผู้ใช้ท่านนี้คาดว่าน่าจะไม่มีคีย์ในระบบนะคะ`
                });
            }

            await prisma.keysDataBase.update({
                where: { id: KeyDataObject.id },
                data: {
                    hwid: null
                }
            });

            return interaction.editReply({
                content: `เรียบร้อยค่ะ ฉันได้ Resethwid ให้คุณ <@${UserIdOption}> แล้ว`
            })

        } catch (error) {
            console.log(error);
            await interaction.editReply({
                content: "ขออภัยด้วยค่ะ ฉันพบปัญหาระหว่างการทํางานโปรดแจ้งผู้ดูแลให้ฉันทีนะค่ะ."
            });
        }
    }
};