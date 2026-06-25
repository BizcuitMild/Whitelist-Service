const { SlashCommandBuilder, MessageFlags, User } = require("discord.js");
const prisma = require('../../Module/PrismaConnector.js');

module.exports = {
    CustomId: "get_script",
    Callback: async (interaction) => {
        try {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral })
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

            return interaction.editReply({
                content: `นี้ค่ะสคริปต์ของคุณ \n\`\`\`lua\ngetgenv().Keys = "${KeyDataObject.key}"\ngetgenv().UserId = "${UserId}"\nloadstring(game:HttpGet('https://raw.githubusercontent.com/Yenixs/PIGHUB/refs/heads/main/Loader.luau'))();\n\`\`\``
            })
        } catch (err) {
            console.log(err)
            return interaction.editReply({
                content: "ขออภัยค่ะระบบมีปัญหา, แนะนําสามารถแจ้งแอดมินได้นะค่ะ"
            })
        }
    }
} 