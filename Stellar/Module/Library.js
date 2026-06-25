const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const charactersLength = characters.length;
const charRegex = /^[a-z0-9]*$/i;
const timeRegex = /^(\d+)\s*(s|m|h|d|w|mo|y)$/i;
 
const Format_table = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
    mo: 30 * 24 * 60 * 60 * 1000,
    y: 365 * 24 * 60 * 60 * 1000
};
 
const selectMenuBuilders = {
    'Role': require("discord.js").RoleSelectMenuBuilder,
    'Channel': require("discord.js").ChannelSelectMenuBuilder,
    'User': require("discord.js").UserSelectMenuBuilder,
    'Mentionable': require("discord.js").MentionableSelectMenuBuilder,
    'String': require("discord.js").StringSelectMenuBuilder,
};
 
const {EmbedBuilder,ActionRowBuilder,ButtonBuilder,ButtonStyle,ModalBuilder,TextInputBuilder,TextInputStyle,MessageFlags,StringSelectMenuBuilder,ChannelSelectMenuBuilder,RoleSelectMenuBuilder,UserSelectMenuBuilder,MentionableSelectMenuBuilder,} = require("discord.js");
 
module.exports = {
    redeem_vouchers: async function (phone_number, voucher_code) {
        voucher_code = voucher_code.replace('https://gift.truemoney.com/campaign/?v=', '').trim();
 
        if (!voucher_code) {
            return {
                status: 'FAIL',
                reason: 'Voucher code cannot be empty.'
            };
        }
 
        if (!charRegex.test(voucher_code)) {
            return {
                status: 'FAIL',
                reason: 'Voucher only allows English alphabets or numbers.'
            };
        }
 
        try {
            const response = await fetch(`https://gift.truemoney.com/campaign/vouchers/${voucher_code}/redeem`, {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                    "User-Agent": "multilabxxxxxxxx",
                },
                body: JSON.stringify({
                    mobile: phone_number,
                    voucher_hash: voucher_code
                }),
            });
 
            if (!response.ok) {
                return {
                    status: 'FAIL',
                    reason: `HTTP Error: ${response.status}`
                };
            }
 
            const json = await response.json();
 
            if (!json?.status?.code) {
                return {
                    status: 'FAIL',
                    reason: 'Invalid response'
                };
            }
 
            return {
                status: json.status.code === 'SUCCESS' ? 'SUCCESS' : 'FAIL',
                reason: json.status.message
            };
 
        } catch (err) {
            return {
                status: 'FAIL',
                reason: `Network error: ${err.message}`
            };
        }
    },
 
    GenerateStringId: function (length) {
        let result = '';
        for (let i = 0; i < length; i++) {
            result += characters[Math.floor(Math.random() * charactersLength)];
        }
        return result;
    },
 
    FormatTime: function (time) {
        if (time === '-1') return null;
        if (typeof time !== "string") {
            throw new Error("time is not string");
        }
 
        const match = time.trim().match(timeRegex);
        if (!match) {
            throw new Error("invalid format");
        }
 
        const value = Number(match[1]);
        const unit = match[2].toLowerCase();
 
        return value * Format_table[unit];
    },
 
    FormatCheck: function (value) {
        if (value === "-1") return true;
        if (typeof value !== "string") return false;
 
        const match = value.trim().match(timeRegex);
        if (!match) return false;
 
        const number = Number(match[1]);
        const unit = match[2].toLowerCase();
 
        if (!Number.isFinite(number) || number <= 0) return false;
        if (!Format_table[unit]) return false;
 
        return true;
    },
 
    Embed: function (option = {}) {
        const Embed = new EmbedBuilder()
            .setColor(option.color ?? 0x2f3136)
            .setTitle(option.title ?? null)
            .setDescription(option.description ?? null)
            .setThumbnail(option.thumbnail ?? null)
            .setImage(option.image ?? null)
            .setFooter(
                option.footer
                    ? { text: option.footer.text, iconURL: option.footer.iconURL ?? null }
                    : null
            )
            .setTimestamp(option.timestamp ? new Date() : null);
 
        if (option.author) {
            Embed.setAuthor({
                name: option.author.name ?? null,
                iconURL: option.author.iconURL ?? null,
                url: option.author.url ?? null
            });
        }
 
        if (option.fields && Array.isArray(option.fields) && option.fields.length > 0) {
            Embed.addFields(option.fields);
        }
 
        return Embed;
    },
 
    Button: function (buttons = []) {
        const row = new ActionRowBuilder();
 
        for (const btn of buttons) {
            const button = new ButtonBuilder()
                .setCustomId(btn.customId)
                .setLabel(btn.label)
                .setStyle(ButtonStyle[btn.style] ?? ButtonStyle.Primary)
                .setDisabled(btn.disabled ?? false);
 
            if (btn.emoji) {
                button.setEmoji(btn.emoji);
            }
 
            row.addComponents(button);
        }
 
        return row;
    },
 
    Modal: function (customId, title, inputs = []) {
        const modal = new ModalBuilder()
            .setCustomId(customId)
            .setTitle(title);
 
        for (const input of inputs) {
            const textInput = new TextInputBuilder()
                .setCustomId(input.id)
                .setLabel(input.label)
                .setStyle(input.style ?? TextInputStyle.Short)
                .setRequired(input.required ?? true);
 
            modal.addComponents(
                new ActionRowBuilder().addComponents(textInput)
            );
        }
 
        return modal;
    },
 
    SelectMenu: function (menus = []) {
        const rows = [];
 
        for (const menu of menus) {
            const row = new ActionRowBuilder();
            const MenuBuilder = selectMenuBuilders[menu.type] ?? StringSelectMenuBuilder;
            
            let component = new MenuBuilder()
                .setCustomId(menu.customId)
                .setPlaceholder(menu.placeholder ?? `Select a ${menu.type || 'option'}`)
                .setMinValues(menu.minValues ?? 1)
                .setMaxValues(menu.maxValues ?? 1)
                .setDisabled(menu.disabled ?? false);
 
            if (menu.type === 'Channel' && menu.channelTypes) {
                component.addChannelTypes(menu.channelTypes);
            }
 
            if ((menu.type === 'String' || !menu.type) && menu.options) {
                component.addOptions(menu.options);
            }
 
            row.addComponents(component);
            rows.push(row);
        }
 
        return rows;
    },
};