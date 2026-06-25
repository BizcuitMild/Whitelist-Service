const { SlashCommandBuilder, MessageFlags, AttachmentBuilder } = require("discord.js");
const prisma = require('../../Module/PrismaConnector.js');
const Library = require('../../Module/Library.js')

module.exports = {
    data: new SlashCommandBuilder()
        .setName("addwhitelist")
        .setDescription("เลือกผู้ใช้ที่อยากให้ Whitelist เขาค่ะ.")
        .setDefaultMemberPermissions(0x8)

        .addUserOption(opt =>
            opt.setName("user")
                .setDescription("เลือกผู้ใช้ที่อยากให้ whitelist ค่ะ")
                .setRequired(true)
        )

        .addStringOption(opt =>
            opt.setName("duration")
                .setDescription("ระยะเวลาคีย์ค่ะ (1s,1m,1d,1mo,1y) ถาวรคือ -1 ค่ะ")
                .setRequired(true)
        ),

    async execute(interaction) {
        await interaction.deferReply({ flags : MessageFlags.Ephemeral });

        try {
            const UserObject = interaction.options.getUser("user");
            const UserObjectId = UserObject.id;
            const duration = interaction.options.getString("duration");

            if (!Library.FormatCheck(duration)) return interaction.editReply({ content: "ขอโทษค่ะระยะเวลา ไม่สามารถเอามาคํานวณได้." });

            const KeyDataObject = await prisma.keysDataBase.findFirst({
                where: { discordId: UserObjectId }
            });

            if (KeyDataObject) {
                if (KeyDataObject && KeyDataObject.expiredAt && KeyDataObject.expiredAt < new Date()) {

                    await prisma.keysDataBase.delete({
                        where: {id: KeyDataObject.id}
                    })

                    return interaction.editReply({
                        content: `<@${UserObjectId}> คีย์ของหมดอายุแล้วค่ะ โปรดลองอีกครั้ง`
                    });
                }

                return interaction.editReply({
                    content: `<@${UserObjectId}> ผู้ใช้คนนี้มีคีย์อยู่ในระบบอยู่แล้วนะค่ะ`
                });
            }

            await prisma.keysDataBase.create({
                data: {
                    key: Library.GenerateStringId(30),
                    activated: true,
                    discordId: UserObjectId,
                    hwid: null,
                    Blacklist: false,
                    expiresduration: duration,
                    canresethwidat: new Date(),
                    expiredAt: duration === "-1" ? null : new Date(Date.now() + Library.FormatTime(duration))
                }
            });

            if (!interaction.member.roles.cache.has('1448337757565878312')) {
                const role = interaction.guild.roles.cache.get('1448337757565878312');
                if (role) await interaction.member.roles.add(role).catch(console.error);
            }

            return interaction.editReply({
                content: `เรียบร้อยค่ะ ฉันได้เพิ่ม <@${UserObjectId}> เข้า whitelist แล้ว`
            });
        } catch (error) {
            console.log(error);
            await interaction.editReply({
                content: "ขออภัยด้วยค่ะ ฉันพบปัญหาระหว่างการทํางานโปรดแจ้งผู้ดูแลให้ฉันทีนะค่ะ."
            });
        }
    }
};