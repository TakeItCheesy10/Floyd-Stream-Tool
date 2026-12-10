// Adapted from Versari's two-level SF6 scorebug. Local data only; no remote match feed.
const $ = id => document.getElementById(id);
let previous = '', characters;
const text = (id, value) => {
    const element = $(id); if (!element) return;
    const next = String(value ?? '');
    if (element.textContent === next) return;
    const animate = previous && document.body.dataset.theme === 'floyd' &&
        !document.body.classList.contains('versus-screen') &&
        /^(p[12])(Team|Name|Score|BattleScore|CenterScore|CenterBattleScore)$/.test(id) &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.textContent = next;
    if (animate) {
        element.getAnimations().forEach(animation => animation.cancel());
        const away = id.startsWith('p2');
        element.animate([
            { opacity: .55, transform: away ? 'translateX(6px) skewX(8deg)' : 'translateX(-6px) skewX(-8deg)', clipPath: away ? 'inset(0 0 0 80%)' : 'inset(0 80% 0 0)', filter: 'brightness(1.8)' },
            { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0 0)', filter: 'brightness(1.2)', offset: .58 },
            { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0 0)', filter: 'brightness(1)' }
        ], { duration: 430, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
};
function pips(id, count, max) {
    const host = $(id); if (!host) return;
    host.replaceChildren(...Array.from({ length: max }, (_, index) => { const pip = document.createElement('i'); pip.className = index < count ? 'won' : ''; return pip; }));
}
async function refresh() {
    try {
        const response = await fetch('/api/state', { cache: 'no-store' });
        if (!response.ok) throw Error('Match connection unavailable');
        const saved = await response.json();
        if (saved.gameId !== 'street-fighter-6') { document.body.hidden = true; previous = ''; return; }
        document.body.hidden = false;
        const signature = JSON.stringify(saved.match);
        if (signature === previous) return;
        if (!characters) {
            const profiles = await fetch('/api/games', { cache: 'no-store' }).then(r => r.json());
            characters = profiles.find(g => g.id === 'street-fighter-6').characters;
        }
        const match = saved.match;
        document.body.dataset.theme = match.theme || 'floyd';
        const schoolColors = document.body.dataset.theme === 'floyd';
        document.body.style.setProperty('--blue', schoolColors ? (match.p1PrimaryColor || '#203cff') : '#203cff');
        document.body.style.setProperty('--red', schoolColors ? (match.p2PrimaryColor || '#ff3126') : '#ff3126');
        for (const p of ['p1', 'p2']) {
            document.body.style.setProperty('--' + p + '-primary', schoolColors ? (match[p + 'PrimaryColor'] || (p === 'p1' ? '#203cff' : '#ff3126')) : (p === 'p1' ? '#203cff' : '#ff3126'));
            document.body.style.setProperty('--' + p + '-secondary', schoolColors ? (match[p + 'SecondaryColor'] || '#ffffff') : '#ffffff');
            document.querySelectorAll('.fight-side.' + (p === 'p1' ? 'home' : 'away')).forEach(side => side.dataset.colorStrength = 'bold');
            document.body.style.setProperty('--' + p + '-presence', '.8');
        }
        document.dispatchEvent(new Event('school-colors-updated'));
        const max = match.bestOf === 'Bo3' ? 2 : 3;
        text('eventName', match.tournamentName || 'FLOYD ESPORTS');
        text('roundName', match.round || 'MATCH DAY');
        text('seriesLabel', match.bestOf === 'Bo3' ? 'BEST OF 3' : 'BEST OF 5');
        text('firstTo', max);
        text('matchPosition', `SET ${match.currentSet} � BATTLE ${match.currentBattle}`);
        for (const p of ['p1', 'p2']) {
            text(`${p}Team`, match[`${p}Team`] || (p === 'p1' ? 'HOME TEAM' : 'AWAY TEAM'));
            text(`${p}Name`, match[`${p}Name`] || (p === 'p1' ? 'PLAYER 1' : 'PLAYER 2'));
            text(`${p}Character`, match[`${p}Character`] === 'Random' ? 'SELECT FIGHTER' : match[`${p}Character`]);
            text(`${p}Score`, match[`${p}NScore`]);
            text(`${p}BattleScore`, match[`${p}BattleScore`]);
            text(`${p}CenterScore`, match[`${p}NScore`]);
            text(`${p}CenterBattleScore`, match[`${p}BattleScore`]);
            pips(`${p}SetPips`, Number(match[`${p}NScore`]), max);
            pips(`${p}BattlePips`, Number(match[`${p}BattleScore`]), 2);
            const icon = $(`${p}Icon`);
            if (icon) {
                const fighter = characters.find(c => c.name === match[`${p}Character`]);
                icon.hidden = !fighter; if ($(p+'IconUnknown')) $(p+'IconUnknown').hidden = Boolean(fighter);
                icon.onerror = () => { icon.hidden = true; icon.removeAttribute('src'); previous=''; };
                if (fighter && icon.getAttribute('src') !== fighter.art) { icon.src = fighter.art; icon.alt = fighter.name; }
            }
            const art = $(`${p}Art`);
            if (art) {
                const fighter = characters.find(c => c.name === match[`${p}Character`]);
                art.hidden = !fighter; if ($(p+'Unknown')) $(p+'Unknown').hidden = Boolean(fighter);
                art.onerror = () => { art.removeAttribute('src'); art.dataset.source=''; previous=''; art.hidden = true; if ($(p+'Unknown')) $(p+'Unknown').hidden=false; };
                if (fighter && art.getAttribute('src') !== fighter.art) { art.src = fighter.art; art.alt = fighter.name; }
            }
        }
        previous = signature;
    } catch (error) { console.warn(error.message); }
    finally { setTimeout(refresh, 500); }
}
refresh();

