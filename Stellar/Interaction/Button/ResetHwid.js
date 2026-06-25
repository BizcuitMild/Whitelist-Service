const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const prisma = require('../../Module/PrismaConnector.js');
const Library = require('../../Module/Library.js')

module.exports = {
    CustomId: "reset_hwid",
    Callback: async (interaction) => {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral })

        try {
            const UserId = interaction.user.id

            const KeyDataObject = await prisma.keysDataBase.findFirst({
                where: { discordId: UserId }
            });

            if (!KeyDataObject) {
                return interaction.editReply({
                    content: "ขออภัยค่ะ ดิฉันตรวจสอบไม่เจอเลยว่าคุณมีคีย์ในระบบ."
                })
            }

            if (KeyDataObject.expiredAt && KeyDataObject.expiredAt < new Date()) {

                await prisma.keysDataBase.delete({
                    where: {id: KeyDataObject.id}
                })

                return interaction.editReply({
                    content: "คีย์ของคุณหมดอายุแล้วค่ะ โปรดลองอีกครั้ง"
                });
            }

            if (KeyDataObject.canresethwidat > new Date()) {
                return interaction.editReply({
                    content: `ขออภัยค่ะ ตอนนี้คุณยังไม่สามารถ Resethwid ได้, จะ Resethwid ได้อีกครั้ง ตอน <t:${Math.floor(KeyDataObject.canresethwidat.getTime() / 1000)}:R>`
                });
            }
            
            const CanResetHwidAgain = new Date(Date.now() + Library.FormatTime("9h"));

            await prisma.keysDataBase.update({
                where: { id: KeyDataObject.id },
                data: { canresethwidat: CanResetHwidAgain, hwid: null }
            });

            return interaction.editReply({
                content: "Reset hwid สําเร็จแล้วค่ะ"
            })
        } catch (err) {
            console.log(err)
            await interaction.editReply({
                content: "ขออภัยค่ะระบบมีปัญหา, แนะนําสามารถแจ้งแอดมินได้นะค่ะ"
            })
        }
    }
} 