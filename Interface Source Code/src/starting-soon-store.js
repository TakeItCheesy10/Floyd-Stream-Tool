const fs = require('node:fs');
const path = require('node:path');

const defaults = Object.freeze({ school: '', primary: '#164fff', secondary: '#f52d40', logo: '' });
function validate(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw Object.assign(new Error('Invalid Starting Soon settings'), { status: 400 });
    const school = input.school ?? '';
    if (typeof school !== 'string' || school.length > 60) throw Object.assign(new Error('School name must be 60 characters or fewer'), { status: 400 });
    for (const key of ['primary', 'secondary']) if (typeof input[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(input[key])) throw Object.assign(new Error('Choose a valid school color'), { status: 400 });
    const logo = input.logo ?? '';
    if (typeof logo !== 'string' || logo.length > 1400000 || (logo && !/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(logo))) throw Object.assign(new Error('Choose a PNG or JPG logo under 1 MB after resizing'), { status: 400 });
    if (logo && !Buffer.from(logo.slice(22), 'base64').subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) throw Object.assign(new Error('Invalid logo image'), { status: 400 });
    return { school: school.trim(), primary: input.primary.toLowerCase(), secondary: input.secondary.toLowerCase(), logo };
}
function createStartingSoonStore(dataDir) {
    const file = path.join(dataDir, 'starting-soon.json');
    let current = fs.existsSync(file) ? validate(JSON.parse(fs.readFileSync(file, 'utf8'))) : { ...defaults };
    return {
        get: () => ({ ...current }),
        save(input) {
            const next = validate(input);
            fs.mkdirSync(dataDir, { recursive: true });
            const temp = file + '.tmp';
            try { fs.writeFileSync(temp, JSON.stringify(next), { encoding: 'utf8', mode: 0o600 }); fs.renameSync(temp, file); }
            finally { if (fs.existsSync(temp)) fs.unlinkSync(temp); }
            current = next;
            return { ...current };
        }
    };
}
module.exports = { createStartingSoonStore };

