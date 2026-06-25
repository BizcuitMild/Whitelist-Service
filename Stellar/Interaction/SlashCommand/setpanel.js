const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const Library = require('../../Module/Library.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName("setpanel")
        .setDescription("ส่งแผงจัดการสคริปต์ลงช่องค่ะ")
        .setDefaultMemberPermissions(0x8),

    async execute(interaction) {

        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        try {
            const Button = Library.Button([
                { customId: 'redeem_key', label: 'Redeem Key', emoji: '🔑', style: 'Success'   },
                { customId: 'get_script', label: 'Get Script', emoji: '📜', style: 'Primary'   },
                { customId: 'reset_hwid', label: 'Reset HWID', emoji: '💻', style: 'Secondary' },
            ]);

            const Panel = Library.Embed({
                color: 0x5865F2,
                title: 'PIG HUB',
                description: 'This control panel is for the project: **PIG HUB**\nClick the buttons below to manage your whitelist access!',
                footer: { text: 'Send by ' + interaction.user.tag },
                timestamp: true,
            });

            await interaction.editReply({
                content : "ส่ง Panel Whitelist สําเร็จแล้วค่ะ"
            })

            await interaction.channel.send({
                embeds : [Panel],
                components : [Button]
            })
        } catch (error) {
            console.log(error);
            await interaction.editReply({
                content: "ขออภัยด้วยค่ะ ฉันพบปัญหาระหว่างการทํางานโปรดแจ้งผู้ดูแลให้ฉันทีนะค่ะ."
            });
        }
    }
};