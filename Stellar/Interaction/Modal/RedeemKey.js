const { SlashCommandBuilder, MessageFlags, User } = require("discord.js");
const prisma = require('../../Module/PrismaConnector.js');
const Library = require("../../Module/Library.js");

module.exports = {
    CustomId: "redeem_key",
    Callback: async (interaction) => {

        try {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            const UserId = interaction.user.id

            const KeyDataObject = await prisma.keysDataBase.findFirst({
                where: { discordId: UserId }
            });


            if (KeyDataObject) {
                if (KeyDataObject.expiredAt && KeyDataObject.expiredAt < new Date()) {

                    await prisma.keysDataBase.delete({
                        where: {id: KeyDataObject.id}
                    })

                    return interaction.editReply({
                        content: "คีย์ของคุณหมดอายุแล้วค่ะ โปรดลองอีกครั้ง"
                    });
                }
                
                return interaction.editReply({
                    content: "ขออภัยค่ะ แต่คุณมีคีย์เรียบร้อยแล้ว"
                })
            }

            const keys_value = interaction.fields.getTextInputValue('key_value').trim();

            const KeyValueObject = await prisma.keysDataBase.findFirst({
                where: { key: keys_value }
            });

            if (!KeyValueObject) {
                return interaction.editReply({
                    content: "ขออภัยค่ะไม่พบคีย์ที่คุณต้องการใช้งาน"
                })
            }

            if (KeyValueObject.discordId) {
                return interaction.editReply({
                    content: "ขออภัยค่ะคีย์นี้มีคนอื่นใช้งานอยู่แล้ว"
                })
            }

            if (!interaction.member.roles.cache.has('1448337757565878312')) {
                const role = interaction.guild.roles.cache.get('1448337757565878312');
                if (role) await interaction.member.roles.add(role).catch(console.error);
            }

            const DateExpiredTime = (KeyValueObject.expiresduration && KeyValueObject.expiresduration !== '-1') ? new Date(Date.now() + Library.FormatTime(KeyValueObject.expiresduration)) : null;

            await prisma.keysDataBase.update({
                where: { id: KeyValueObject.id },
                data: {
                    discordId: UserId,
                    activated: true,
                    expiredAt: DateExpiredTime
                }
            });

            return interaction.editReply({
                content: "เรียบร้อยค่ะคุณใช้งานคีย์นี้สําเร็จ, ขอให้สนุกนะค่ะ"
            })
        } catch (err) {
            console.log(err)
            try {
                if (!interaction.replied && !interaction.deferred) {
                    await interaction.reply({
                        content: "ขออภัยค่ะระบบมีปัญหา, แนะนําสามารถแจ้งแอดมินได้นะค่ะ",
                        flags: MessageFlags.Ephemeral
                    });
                } else {
                    await interaction.editReply({
                        content: "ขออภัยค่ะระบบมีปัญหา, แนะนําสามารถแจ้งแอดมินได้นะค่ะ"
                    });
                }
            } catch {}
        }
    }
} 