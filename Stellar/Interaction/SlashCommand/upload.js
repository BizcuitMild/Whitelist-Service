const { SlashCommandBuilder, MessageFlags, AttachmentBuilder } = require("discord.js");
const Client = `
    local KeyClient = getgenv().Keys or "none"
    local UserIdClient = getgenv().UserId or "none"
    local JMPCount = 0

    local raw_clonefunction = clonefunction or function(d) return d end

    local raw_pcall = raw_clonefunction(pcall)
    local raw_tostring = raw_clonefunction(tostring)
    local raw_hookfunction = raw_clonefunction(hookfunction)
    local raw_rawequal = raw_clonefunction(rawequal)
    local raw_type = raw_clonefunction(type)
    local raw_typeof = raw_clonefunction(typeof)
    local raw_random = raw_clonefunction(math.random)
    local raw_os_time = raw_clonefunction(os.time)
    local raw_tonumber = raw_clonefunction(tonumber)

    local raw_islclosure = islclosure and raw_clonefunction(islclosure)
    local raw_isfunctionhooked = isfunctionhooked and raw_clonefunction(isfunctionhooked)

    local raw_getgenv = getgenv()

    local raw_string, raw_table, raw_math = string, table, math

    local raw_byte, raw_char, raw_format, raw_gsub, raw_gmatch = string.byte, string.char, string.format, string.gsub, string.gmatch

    local MarketplaceService = game:GetService("MarketplaceService")
    local HttpService = game:GetService("HttpService")
    local Players = game:GetService("Players")

    local Client = Players.LocalPlayer
    local GameName = MarketplaceService:GetProductInfo(game.PlaceId).Name
    local JobId = game.JobId

    local UrlBase = "https://water-achieve-private-marker.trycloudflare.com/"

    local Notification = loadstring(game:HttpGet("https://pastefy.app/X9BLIiZM/raw"))()

    local SECRET_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRhIjoiYTNkOWYyZWQxMDFhNDAwOTgyMjk4OTRkYWE3MzIyYzQ3MDE4NDViNDU0MDA3YjFiN2EiLCJkZWNvZGVkIjoi77-977-977-977-9XHUwMDEwXHUwMDFhQFx077-9Ke-_vU3vv71zXCLvv71wXHUwMDE4Re-_vVRcdTAwMDB7XHUwMDFieiIsImlhdCI6MTc3NTkwMjY5NywiZXhwIjoxNzc1OTA2Mjk3fQ.bw8jL1HWrje5b8sV353HXfmjEh-k_kfvBg2W3glfA0Y"

    local function bxor(a, b)
        local res = 0
        local bit = 1
        while a > 0 or b > 0 do
            local abit = a % 2
            local bbit = b % 2
            if abit ~= bbit then
                res = res + bit
            end
            a = raw_math.floor(a / 2)
            b = raw_math.floor(b / 2)
            bit = bit * 2
        end
        return res
    end

    local function xorWithKey(data, key)
        local result = {}
        for i = 1, #data do
            local db = raw_byte(data, i)
            local kb = raw_byte(key, ((i-1) % #key) + 1)
            result[i] = raw_char(bxor(db, kb))
        end
        return raw_table.concat(result)
    end

    local function toHex(str)
        return raw_gsub(str, ".", function(c)
            return raw_format("%02x", raw_byte(c))
        end)
    end

    local function fromHex(hex)
        if #hex % 2 ~= 0 then
            error("Hex string must have even length")
        end
        
        local result = {}
        for i = 1, #hex, 2 do
            local chunk = raw_string.sub(hex, i, i + 1)
            local byte = raw_tonumber(chunk, 16)
            if not byte then
                error("Invalid hex string: " .. chunk)
            end
            raw_table.insert(result, raw_char(byte))
        end
        return raw_table.concat(result)
    end

    local function randomIV()
        local t = {}
        for i = 1, 16 do
            t[i] = raw_char(raw_random(0,255))
        end
        return raw_table.concat(t)
    end

    local function split(str, sep)
        local t = {}
        for s in raw_gmatch(str, "([^"..sep.."]+)") do
            raw_table.insert(t, s)
        end
        return t
    end

    local function encrypt(text)
        local iv = randomIV()
        local ivHex = toHex(iv)
        local ivBinary = iv
        local mixedKey = SECRET_KEY .. ivBinary
        local encrypted = xorWithKey(raw_tostring(text), mixedKey)
        return ivHex .. "." .. toHex(encrypted)
    end

    local function decrypt(payload)
        local parts = split(payload, ".")
        local ivHex = parts[1]
        local encHex = parts[2]

        if not ivHex or not encHex then
            error("Invalid payload format")
        end

        local ivBinary = fromHex(ivHex)
        local mixedKey = SECRET_KEY .. ivBinary
        local encrypted = fromHex(encHex)

        return xorWithKey(encrypted, mixedKey)
    end

    local function EQ(a,b,c)
        JMPCount = JMPCount + 1

        if not c then
            return (raw_type(a) == raw_typeof(b) and raw_typeof(a) == raw_type(b) and not(raw_type(a) ~= raw_typeof(b) and raw_typeof(a) ~= raw_type(b))) and ((#raw_tostring(a) == #raw_tostring(b)) and not (#raw_tostring(a) ~= #raw_tostring(b))) and raw_rawequal(a,b) and (not(raw_tostring(a) < raw_tostring(b)) and not (raw_tostring(a) > raw_tostring(b)) and raw_rawequal(raw_tostring(a),raw_tostring(b))) 
        end

        return (EQ(a,b) and EQ(a,c) and EQ(b,c))
    end

    local function TamperFunc()
        Client:Kick("Tamper Detected")
        
        while true do end 

        return coroutine.yield()
    end

    do 
        if raw_tostring(print):find("Lua") then 
            TamperFunc()
        end

        if debug.traceback():find('http') or debug.traceback():find('dump') then 
            TamperFunc()
        end
    end

    JMPCount = JMPCount + 1

    local raw_httprequest = (syn and syn.request) or http and http.request or request or (fluxus and fluxus.request) or (Krnl and Krnl.HttpRequest) or (getgenv().request)

    do
        if raw_httprequest then
            if not raw_getgenv['fireproxmityprompts'] then  
                raw_getgenv['fireproxmityprompts'] = raw_clonefunction(raw_httprequest)
            end 
        end
    end

    JMPCount = JMPCount + 1

    do
        if math.random() == math.random() then
            TamperFunc()
        end

        if raw_isfunctionhooked(math.random) then 
            TamperFunc()
        end

        raw_getgenv['hookfunctions'] = math.random and raw_clonefunction(raw_hookfunction) or math.random
    end

    JMPCount = JMPCount + 1

    raw_pcall(function()
        local h = Instance.new("Hat")
        h.Name = "__tamper_test"
        h.Parent = workspace
        h:Destroy()
        if workspace:FindFirstChild("__tamper_test") then
            TamperFunc()
        end
    end)

    JMPCount = JMPCount + 1

    do 
        if not raw_islclosure(function() end) then 
            TamperFunc()
        end
    end

    JMPCount = JMPCount + 1

    local raw_request = raw_getgenv['fireproxmityprompts']

    if not raw_request then
        Notification:Notify({
            Title = "Something went wrong",
            Description = "Please Try again",
            Time = 5
        })
        return
    end 

    local RngF,RngS,RngT,RngFS,RngFi = raw_random(1000000,9999999),raw_random(1000000,9999999),raw_random(1000000,9999999),raw_random(1000000,9999999),raw_random(1000000,9999999)

    local function enc(v)
        return HttpService:UrlEncode(encrypt(v))
    end

    local Url = UrlBase .. "api/check_key?g=" .. enc(GameName) .. "&j=" .. enc(JobId) .. "&t=" .. enc(raw_tostring(os.time() * 1000)) .. "&n=" .. enc(Client.Name)

    local response = raw_request({
        Url = Url,
        Method = "POST",
        Headers = {
            ["Content-Type"] = "application/json"
        },
        Body = HttpService:JSONEncode({
            Key = encrypt(KeyClient),
            DiscordId = encrypt(UserIdClient),
            Rng1 = RngF,
            Rng2 = RngS,
            Rng3 = RngT,
            Rng4 = RngFS,
            Rng5 = RngFi
        })
    })

    JMPCount = JMPCount + 1

    do
        if not (response or response.Body) then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Server not respone",
                Time = 5
            })
            return 
        end
    end

    JMPCount = JMPCount + 1

    local State,Respone = raw_pcall(function()
        return HttpService:JSONDecode(response.Body)
    end)

    do 
        if not (State or Respone) then
            Notification:Notify({
                Title = "An error occurred",
                Description = "Can't decode respone",
                Time = 5
            })
            return 
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not Respone.success then 
            Notification:Notify({
                Title = "An error occurred",
                Description = Respone.text or "Unknow Error",
                Time = 5
            })
            return 
        end
    end 

    JMPCount = JMPCount + 1

    do 
        if Respone.message ~= "KEY_VALID" then 
            return 
        end
    end

    JMPCount = JMPCount + 1

    do 
        if Respone.text ~= "The provided key is valid." then 
            return 
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not Respone.token then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Token not found",
                Time = 5
            })
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not Respone.sig then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature not found",
                Time = 5
            })
        end
    end

    JMPCount = JMPCount + 1

    local Rng1 = (Respone.Rng + 32) / 2
    local Rng2 = (Respone.Rng2 - 256) / 5
    local Rng3 = (Respone.Rng3 - (Respone.Rng * 3) - Respone.Rng2 + 64) / 2
    local Rng4 = (Respone.Rng4 - (Respone.Rng2 * 2) + Respone.Rng + 128) * 2
    local Rng5 = ((Respone.Rng5 + 512) / 4) - Respone.Rng3 - Respone.Rng4

    local TokenDecrypt = decrypt(Respone.token)
    local TokenPart = raw_string.split(TokenDecrypt, ":")

    JMPCount = JMPCount + 1

    do 
        if not (Rng1 or Rng2 or Rng3 or Rng4 or Rng5) then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Can't Decode some data",
                Time = 5
            })
            return
        end

        JMPCount = JMPCount + 1

        if not TokenPart then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Can't Split Token Part",
                Time = 5
            })
            return
        end
    end 

    JMPCount = JMPCount + 1

    do 
        if not TokenPart[1] == KeyClient then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Key Client Missmatch",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not TokenPart[2] == UserIdClient then
            Notification:Notify({
                Title = "An error occurred",
                Description = "ID User Missmatch",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if raw_os_time() > raw_tonumber(TokenPart[3]) then
            Notification:Notify({
                Title = "An error occurred",
                Description = "Timezone Error or TimeStamp Expired",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    local SignatureDecrypt = decrypt(Respone.sig)
    local SignaturePart = raw_string.split(SignatureDecrypt, ":")
    local RngSig1 = (SignaturePart[4] + 32) / 2
    local RngSig2 = (SignaturePart[5] - 256) / 5
    local RngSig3 = (SignaturePart[6] - (SignaturePart[4] * 3) - SignaturePart[5] + 64) / 2
    local RngSig4 = (SignaturePart[7] - (SignaturePart[5] * 2) + SignaturePart[4] + 128) * 2
    local RngSig5 = ((SignaturePart[8] + 512) / 4) - SignaturePart[6] - SignaturePart[7]

    JMPCount = JMPCount + 1

    do 
        if raw_os_time() > raw_tonumber(SignaturePart[3]) then
            Notification:Notify({
                Title = "An error occurred",
                Description = "Timezone Error of TimeStamp Expired",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not raw_tostring(RngSig1) == raw_tostring(RngF) then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 1",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not raw_tostring(RngSig1) == raw_tostring(RngF) then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 1",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not raw_tostring(RngSig2) == raw_tostring(RngS) then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 2",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not raw_tostring(RngSig3) == raw_tostring(RngT) then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 3",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not raw_tostring(RngSig4) == raw_tostring(RngFS) then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 4",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not raw_tostring(RngSig5) == raw_tostring(RngFi) then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 5",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not raw_tostring(SignaturePart[4]) == raw_tostring(Respone.Rng) then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 1/1",
                Time = 5
            })
            return
        end 
    end

    JMPCount = JMPCount + 1

    do 
        if not raw_tostring(SignaturePart[5]) == raw_tostring(Respone.Rng2) then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 2/1",
                Time = 5
            })
            return
        end 
    end

    JMPCount = JMPCount + 1

    do 
        if not raw_tostring(SignaturePart[6]) == raw_tostring(Respone.Rng3) then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 3/1",
                Time = 5
            })
            return
        end 
    end

    JMPCount = JMPCount + 1

    do 
        if not raw_tostring(SignaturePart[7]) == raw_tostring(Respone.Rng4) then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 4/1",
                Time = 5
            })
            return
        end 
    end

    JMPCount = JMPCount + 1

    do 
        if not raw_tostring(SignaturePart[8]) == raw_tostring(Respone.Rng5) then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 5/1",
                Time = 5
            })
            return
        end 
    end

    JMPCount = JMPCount + 1

    do 
        if not Rng1 == RngF then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 1/2",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not Rng2 == RngS then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 2/2",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not Rng3 == RngT then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 3/2",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not Rng4 == RngFS then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 4/2",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not Rng5 == RngFi then 
            Notification:Notify({
                Title = "An error occurred",
                Description = "Signature Error in checking State 5/2",
                Time = 5
            })
            return
        end
    end

    JMPCount = JMPCount + 1

    do 
        if not EQ(JMPCount, 37) then 
            TamperFunc()
        end
    end

    Notification:Notify({
        Title = "Access Granted",
        Description = "Powered By Pow",
        Time = 5
    })

    \n
`;

module.exports = {
    data: new SlashCommandBuilder()
        .setName("obfuscate")
        .setDescription("แปลงโค้ดของคุณให้อ่านยากเพื่อความปลอดภัยและอัพโหลดให้เอง")
        .setDefaultMemberPermissions(0x8) 
        
        .addAttachmentOption(opt =>
            opt.setName("file")
                .setDescription("อัปโหลดไฟล์โค้ด (.lua) ที่คุณต้องการจะ Obfuscate ค่ะ")
                .setRequired(true)
        ),

    async execute(interaction) {
        try {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            const fileOption = interaction.options.getAttachment("file");
            const fileName = fileOption.name;
            
            if (!fileName.endsWith('.lua') && !fileName.endsWith('.txt')) {
                return interaction.editReply({
                    content: "ขออภัยค่ะ ระบบรองรับเฉพาะไฟล์นามสกุล `.txt` หรือ `.lua` เท่านั้นนะค่ะ"
                });
            }

            const response = await fetch(fileOption.url);
            const rawCode = await response.text();

            if (typeof rawCode !== 'string' || rawCode.trim() === '') {
                return interaction.editReply({
                    content: "ไฟล์ที่คุณส่งมาไม่มีข้อมูลโค้ดอยู่ด้านใน หรือระบบไม่สามารถอ่านได้ค่ะ"
                });
            }

            await interaction.editReply({
                content: "กําลังทํางานรอสักครู่."
            });

            const RealCode = Client + rawCode

            const res = await fetch("https://wearedevs.net/api/obfuscate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ script: RealCode })
            });

            const data = await res.json();

            if (data.error) {
                return interaction.editReply({
                    content: "ขออภัยด้วยค่ะไม่สามารถทําการเข้ารหัสได้โปรดตรวจสอบอีกครั้ง."
                });
            }

            const file = new AttachmentBuilder(Buffer.from(data.obfuscated, "utf8"), {
                name: "Obfuscated.lua"
            });

            await interaction.editReply({
                content: "อัพโหลดเสร็จสิ้นแล้วค่ะ นําไปขึ้นที่ raw ได้เลย.",
                files: [file]
            });
        } catch (error) {
            console.error(error);
            await interaction.editReply({
                content: "ขออภัยด้วยค่ะ ฉันพบปัญหาระหว่างการทํางานโปรดแจ้งผู้ดูแลให้ฉันทีนะค่ะ."
            });
        }
    }
};