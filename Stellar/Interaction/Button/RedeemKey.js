const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const prisma = require('../../Module/PrismaConnector.js');
const Library = require('../../Module/Library.js');

module.exports = {
    CustomId: "redeem_key",
    Callback: async (interaction) => {
        try {
            const modal = Library.Modal('redeem_key', 'Redeem Your Keys', [
                { id: 'key_value', label: 'Keys', required: true }
            ]);

            await interaction.showModal(modal);
        } catch (err) {
            console.log(err)
            await interaction.editReply({
                content: "ขออภัยค่ะระบบมีปัญหา, แนะนําสามารถแจ้งแอดมินได้นะค่ะ"
            })
        }
    }
} 