const { SlashCommandBuilder, MessageFlags, AttachmentBuilder } = require("discord.js");
const prisma = require('../../Module/PrismaConnector.js');
const Library = require('../../Module/Library.js')

module.exports = {
    data: new SlashCommandBuilder()
        .setName("delwhite")
        .setDescription("เลือกผู้ใช้ที่อยากให้ลบออกจาก Whitelist ค่ะ.")
        .setDefaultMemberPermissions(0x8)

        .addUserOption(opt =>
            opt.setName("user")
                .setDescription("เลือกผู้ใช้ที่อยากให้ลบออกจาก whitelist ค่ะ")
                .setRequired(true)
        ),

    async execute(interaction) {
        await interaction.deferReply({ flags : MessageFlags.Ephemeral });

        try {
            const UserObject = interaction.options.getUser("user");
            const UserObjectId = UserObject.id;

            const KeyDataObject = await prisma.keysDataBase.findFirst({
                where: { discordId: UserObjectId }
            });

            if (!KeyDataObject) {
                return interaction.editReply({
                    content: `<@${UserObjectId}> ผู้ใช้คนนี้คาดว่าไม่น่ามีคีย์ในระบบนะคะ`
                });
            }

            if (interaction.member.roles.cache.has('1448337757565878312')) {
                const role = interaction.guild.roles.cache.get('1448337757565878312');
                if (role) await interaction.member.roles.remove(role).catch(console.error);
            }

            await prisma.keysDataBase.delete({
                where: { id: KeyDataObject.id }
            });

            return interaction.editReply({
                content: `เรียบร้อยค่ะ ฉันได้ลบ <@${UserObjectId}> ออกจาก whitelist แล้วค่ะ`
            });
        } catch (error) {
            console.log(error);
            await interaction.editReply({
                content: "ขออภัยด้วยค่ะ ฉันพบปัญหาระหว่างการทํางานโปรดแจ้งผู้ดูแลให้ฉันทีนะค่ะ."
            });
        }
    }
};