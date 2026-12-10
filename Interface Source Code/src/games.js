const { characters } = require('./sf6-characters');
const { validateStreetFighter, validateSmash, validateMadden } = require('./state');
const games = [{
    id: 'smash-ultimate', name: 'Super Smash Bros. Ultimate',
    validate: validateSmash, layouts: { scoreboard: 'Smash Scoreboard.html', versus: 'Smash VS.html' }
}, {
    id: 'street-fighter-6', name: 'Street Fighter 6', characters,
    defaults: { p1Color: 'Blue', p2Color: 'Red', bestOf: 'Bo5', tournamentName: 'Floyd Esports' },
    validate: validateStreetFighter,
    layouts: { scoreboard: 'Street Fighter Scoreboard.html', versus: 'Street Fighter VS.html' }
}, {
    id: 'mario-kart-8-deluxe', name: 'Mario Kart 8 Deluxe', characters: [],
    defaults: { theme: 'floyd' }, validate: (input, info) => validateSmash({ ...input, theme: 'floyd' }, info),
    layouts: { scoreboard: 'Mario Kart Scoreboard.html' }
}, {
    id: 'splatoon-3', name: 'Splatoon 3', characters: [],
    defaults: { theme: 'floyd' }, validate: (input, info) => validateSmash({ ...input, theme: 'floyd' }, info),
    layouts: { scoreboard: 'Splatoon Scoreboard.html' }
}, {
    id: 'madden', name: 'Madden NFL', characters: [], defaults: { theme: 'floyd' }, validate: validateMadden,
    layouts: { scoreboard: 'Madden Scoreboard.html' }
}];
module.exports = { games };
