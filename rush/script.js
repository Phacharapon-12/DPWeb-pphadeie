// ---------------------------------------------------------------
// Drawing tools. One unit is one metre and the ground is at 0.
// SVG counts downwards, so a height is always written with a minus.
// Every function returns SVG code as text.
// ---------------------------------------------------------------

function box(x, bottom, width, height, className) {
    return `<rect class="${className}" x="${x}" y="${-(bottom + height)}" width="${width}" height="${height}"/>`;
}

function shape(points, className) {
    const list = points.map(([x, height]) => `${x},${-height}`).join(" ");
    return `<polygon class="${className}" points="${list}"/>`;
}

// A window with a pointed top. x is its middle.
function pointedWindow(x, bottom, width, height, className = "opening") {
    const left = x - width / 2;
    const right = x + width / 2;
    const top = bottom + height;
    const shoulder = top - width * 0.9;
    return `<path class="${className}" d="M${left} ${-bottom} V${-shoulder} Q${left} ${-(top - width * 0.3)} ${x} ${-top} Q${right} ${-(top - width * 0.3)} ${right} ${-shoulder} V${-bottom} Z"/>`;
}

// A window split by thin stone bars.
function barredWindow(x, bottom, width, height, bars) {
    let svg = pointedWindow(x, bottom, width, height);
    for (let i = 1; i <= bars; i++) {
        const barX = x - width / 2 + (width * i) / (bars + 1);
        const distance = Math.abs(barX - x) / (width / 2);
        svg += `<path class="line" d="M${barX} ${-bottom} V${-(bottom + height - width * (0.2 + distance * 0.55))}"/>`;
    }
    return svg;
}

// A small stone spike.
function pinnacle(x, bottom, width, height, className = "stone") {
    return box(x - width / 2, bottom, width, height * 0.45, className)
        + shape([[x - width * 0.7, bottom + height * 0.45], [x + width * 0.7, bottom + height * 0.45], [x, bottom + height]], className);
}

// The pointed roof of a tower: full of holes, with stone knobs up the edges.
function spire(x, bottom, width, height, className = "stone") {
    let svg = shape([[x - width / 2, bottom], [x + width / 2, bottom], [x, bottom + height]], className);
    for (let i = 0; i < 9; i++) {
        const part = i / 10;
        const y = bottom + height * part;
        const rowWidth = width * (1 - part);
        const holes = i < 3 ? 3 : i < 6 ? 2 : 1;
        for (let hole = 0; hole < holes; hole++) {
            const holeX = x + (hole - (holes - 1) / 2) * (rowWidth / holes) * 0.8;
            svg += pointedWindow(holeX, y + 1.2, (rowWidth / holes) * 0.42, height * 0.065);
        }
        svg += `<circle class="${className}" cx="${x - rowWidth / 2}" cy="${-y}" r="0.7"/><circle class="${className}" cx="${x + rowWidth / 2}" cy="${-y}" r="0.7"/>`;
    }
    const top = bottom + height;
    return svg + box(x - 0.35, top - 4, 0.7, 4, className) + box(x - 1.4, top - 2.6, 2.8, 0.8, className);
}

// The bottom 59 metres of a tower. The builders stopped here in the 1400s.
function towerBottom(x, className = "stone") {
    let svg = box(x - 13, 0, 26, 21, className) + box(x - 12.2, 21, 24.4, 22, className) + box(x - 11.4, 43, 22.8, 16, className);
    for (const side of [-1, 1]) {
        svg += barredWindow(x + side * 5.4, 4, 6.4, 14, 2);
        svg += barredWindow(x + side * 5.2, 23.5, 6.4, 17, 2);
        svg += barredWindow(x + side * 4.8, 45, 6, 13, 2);
        svg += pinnacle(x + side * 12.6, 21, 1.8, 13, className) + pinnacle(x + side * 11.8, 43, 1.7, 13, className);
    }
    for (const edge of [-13, -0.9, 11.2]) {
        svg += `<path class="line" d="M${x + edge} 0 V-21 M${x + edge + 1.8} 0 V-21"/>`;
    }
    return svg + `<path class="line" d="M${x - 13} -20 H${x + 13} M${x - 12.2} -42 H${x + 12.2}"/>`;
}

// From 59 metres to the top at 157.
function towerTop(x, className = "stone") {
    let svg = box(x - 11.4, 59, 22.8, 7, className) + box(x - 8.4, 66, 16.8, 31, className);
    for (const offset of [-5.2, 0, 5.2]) {
        svg += barredWindow(x + offset, 69, 3.6, 24, 1);
    }
    for (const side of [-1, 1]) {
        svg += pinnacle(x + side * 9.6, 66, 3.2, 27, className) + pinnacle(x + side * 7.6, 97, 1.3, 9, className);
    }
    svg += `<path class="line" d="M${x - 11.4} -65 H${x + 11.4} M${x - 8.4} -95.5 H${x + 8.4}"/>`;
    return svg + spire(x, 97, 14.5, 60, className);
}

// The west front: two towers with the main door between them.
// cathedral.svg is this same drawing, saved as a file.
function westFront() {
    let middle = box(-8, 0, 16, 45, "stone") + shape([[-8, 45], [8, 45], [0, 67]], "stone");
    middle += barredWindow(0, 24, 10.5, 20, 3) + pointedWindow(0, 0, 7, 13) + pointedWindow(0, 48, 3.6, 9);
    middle += `<path class="line" d="M-5.5 -13 L0 -22 L5.5 -13 M0 0 V-11"/>`;
    return middle + towerBottom(-19) + towerTop(-19) + towerBottom(19) + towerTop(19);
}

// ---------------------------------------------------------------
// Timeline: the south side, one part at a time
// ---------------------------------------------------------------

// Several window bays next to each other, with buttresses between them.
function bays(start, count, width) {
    let svg = "";
    for (let i = 0; i < count; i++) {
        const x = start + width * (i + 0.5);
        svg += barredWindow(x, 24, width * 0.6, 17, 2);
        svg += shape([[x - width * 0.6, 43], [x + width * 0.6, 43], [x, 50]], "stone");
    }
    for (let i = 0; i <= count; i++) {
        svg += pinnacle(start + width * i, 20, 1.6, 20);
    }
    return svg;
}

function aisle(start, count, width) {
    let svg = box(start, 0, count * width, 20, "stone");
    for (let i = 0; i < count; i++) {
        svg += barredWindow(start + width * (i + 0.5), 4, width * 0.6, 13, 2);
    }
    return svg;
}

const choir = shape([[90, 43], [138, 43], [131, 61], [90, 61]], "roof")
    + box(90, 20, 48, 23, "stone") + bays(90, 6, 8) + aisle(90, 7, 8);
const naveTop = shape([[27, 43], [92, 43], [92, 61], [27, 61]], "roof") + box(27, 14, 48, 29, "stone") + bays(27, 6, 8)
    + box(75, 0, 16, 45, "stone") + shape([[74, 45], [92, 45], [83, 69]], "stone")
    + barredWindow(83, 22, 10, 21, 3) + pointedWindow(83, 0, 6, 13) + pointedWindow(83, 49, 3.4, 8)
    + pinnacle(75, 45, 2, 15) + pinnacle(91, 45, 2, 15);
const smallSpire = box(80.5, 61, 5, 12, "roof") + shape([[79.5, 73], [86.5, 73], [83, 109]], "roof");

// Later parts are drawn first when they stand behind something.
const parts = [
    { from: 1863, to: 1880, top: 160, svg: towerBottom(20, "back") + towerTop(20, "back") },
    { from: 1855, to: 1861, top: 112, svg: smallSpire },
    { from: 1842, to: 1863, top: 72, svg: naveTop },
    { from: 1248, to: 1322, top: 63, svg: choir },
    { from: 1410, to: 1520, top: 20, svg: aisle(27, 6, 8) },
    { from: 1360, to: 1410, top: 59, svg: towerBottom(13) },
    { from: 1863, to: 1880, top: 160, svg: towerTop(13) }
];

const crane = `<g id="crane"><path class="wood" d="M7 -59 L12 -76 L17 -59 M9 -66 H15 M12 -59 V-80 M5 -70 L30 -84 M12 -80 L30 -84 M12 -80 L5 -70 M29.500 -84 V-70"/></g>`;

// Each part is hidden by a clip box that grows upwards.
document.getElementById("side-drawing").innerHTML = parts.map((part, i) =>
    `<clipPath id="part-${i}"><rect x="-20" width="190" y="0" height="0"/></clipPath><g clip-path="url(#part-${i})">${part.svg}</g>`
).join("") + crane;

const stories = [
    [1248, "The first stone is laid. The builders start with the choir, at the east end."],
    [1322, "The choir is finished and blessed. It is only part of the plan."],
    [1360, "Work begins on the south tower."],
    [1410, "The tower stops at about 59 metres. A wooden crane is left on top."],
    [1520, "Money and interest are running out."],
    [1560, "Building stops. For the next 282 years the crane stands over an unfinished cathedral."],
    [1842, "Work starts again, following a medieval drawing of the front."],
    [1863, "The nave is complete, so the choir and the towers are joined at last."],
    [1868, "The old crane comes down. The towers climb quickly."],
    [1880, "Finished, 632 years after the first stone."]
];

const yearInput = document.getElementById("year");

function drawYear() {
    const year = Number(yearInput.value);

    parts.forEach((part, i) => {
        const done = Math.min(Math.max((year - part.from) / (part.to - part.from), 0), 1);
        const rect = document.querySelector(`#part-${i} rect`);
        rect.setAttribute("y", -part.top * done);
        rect.setAttribute("height", part.top * done);
    });

    document.getElementById("crane").style.display = year >= 1410 && year < 1868 ? "" : "none";
    document.getElementById("year-text").textContent = year;

    const past = stories.filter((story) => story[0] <= year);
    document.getElementById("year-story").textContent = past[past.length - 1][1];
}

yearInput.addEventListener("input", drawYear);
drawYear();

// ---------------------------------------------------------------
// Height: two buildings at the same scale
// ---------------------------------------------------------------

const buildings = {
    liberty: {
        height: 93, label: "Statue of Liberty",
        text: "The Statue of Liberty is 93 metres with its base. The cathedral is 64 metres taller.",
        points: [[-14, 0], [-14, 10], [-9, 12], [-7, 46], [-6, 47], [-5, 70], [-7, 88], [-6.5, 93], [-5, 93], [-4.500, 88], [-3, 76], [-2, 80], [2, 80], [3, 74], [5, 66], [6, 47], [7, 46], [9, 12], [14, 10], [14, 0]]
    },
    bigben: {
        height: 96, label: "Big Ben",
        text: "Big Ben's tower is 96 metres. The cathedral is 61 metres taller.",
        points: [[-6, 0], [-6, 52], [-7, 53], [-7, 65], [-5, 71], [-5, 77], [0, 96], [5, 77], [5, 71], [7, 65], [7, 53], [6, 52], [6, 0]]
    },
    pyramid: {
        height: 147, label: "Great Pyramid",
        text: "The Great Pyramid was about 147 metres when it was new. The cathedral is only 10 metres taller.",
        points: [[-115, 0], [0, 147], [115, 0]]
    },
    mahanakhon: {
        height: 314, label: "Mahanakhon",
        text: "Mahanakhon in Bangkok is 314 metres. That is exactly two cathedrals.",
        points: [[-20, 0], [-20, 110], [-16, 110], [-16, 135], [-20, 135], [-20, 314], [20, 314], [20, 250], [15, 250], [15, 215], [20, 215], [20, 70], [16, 70], [16, 45], [20, 45], [20, 0]]
    },
    eiffel: {
        height: 330, label: "Eiffel Tower",
        text: "The Eiffel Tower is 330 metres. It opened in 1889, nine years after the cathedral was finished.",
        points: [[-62, 0], [-40, 57], [-20, 115], [-8, 200], [-4, 276], [-4, 285], [-1, 300], [0, 330], [1, 300], [4, 285], [4, 276], [8, 200], [20, 115], [40, 57], [62, 0], [38, 0], [30, 25], [0, 40], [-30, 25], [-38, 0]]
    }
};

const heightDrawing = document.getElementById("height-drawing");

function showBuilding(name) {
    const building = buildings[name];
    const halfWidth = Math.max(...building.points.map((point) => point[0]));
    const tallest = Math.max(157, building.height);
    const middle = 32 + 14 + halfWidth;
    const full = tallest * 1.14;

    // Text and lines are sized from the view, so they look the same every time.
    const wide = middle + halfWidth + 62;
    const box = heightDrawing.getBoundingClientRect();
    const unit = Math.max(full / box.height, wide / box.width);
    const size = unit * 18;

    let svg = "";
    for (let metres = 50; metres <= tallest; metres += 50) {
        svg += `<path class="grid" stroke-width="${unit}" d="M-1000 ${-metres} H1000"/>`;
    }
    svg += westFront();
    svg += `<g transform="translate(${middle} 0)">${shape(building.points, "other")}</g>`;
    svg += `<text font-size="${size}" text-anchor="middle" x="0" y="${-157 - size * 0.6}">157 m</text>`;
    svg += `<text font-size="${size}" text-anchor="middle" x="${middle}" y="${-building.height - size * 0.6}">${building.height} m</text>`;

    heightDrawing.setAttribute("viewBox", `-46 ${-full} ${wide} ${full}`);
    heightDrawing.setAttribute("preserveAspectRatio", "xMidYMax meet");
    heightDrawing.innerHTML = svg;
    document.getElementById("compare").textContent = building.text;

    for (const button of document.querySelectorAll("#choices button")) {
        button.setAttribute("aria-pressed", button.dataset.name === name);
    }
}

let chosen = "pyramid";
document.getElementById("choices").addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (button) {
        chosen = button.dataset.name;
        showBuilding(chosen);
    }
});

// ---------------------------------------------------------------
// Inside: a window of random coloured squares
// ---------------------------------------------------------------

const glassColors = [
    "#0d2f7a", "#1f56b5", "#4a8fd6", "#9cc7e8", "#0f5a4c", "#2c8c5a", "#7fb35a", "#c9d467",
    "#f2d13c", "#eea527", "#e06d1f", "#c8321f", "#8e1029", "#5b0f38", "#8a3a8c", "#c58cc0",
    "#eee6d0", "#b9b4a4", "#6c5a45", "#2a2740", "#d94f6b", "#f0b8a0", "#16798a", "#57b8b0"
];

function drawGlass() {
    const glass = document.getElementById("glass");
    const pen = glass.getContext("2d");
    const { width, height } = glass;
    const square = 15;

    pen.clearRect(0, 0, width, height);
    pen.save();

    // Everything is cut to the shape of a pointed window.
    pen.beginPath();
    pen.moveTo(0, height);
    pen.lineTo(0, 330);
    pen.quadraticCurveTo(0, 110, width / 2, 0);
    pen.quadraticCurveTo(width, 110, width, 330);
    pen.lineTo(width, height);
    pen.closePath();
    pen.clip();

    pen.fillStyle = "#0b0c0f";
    pen.fillRect(0, 0, width, height);
    for (let y = 0; y < height; y += square) {
        for (let x = 0; x < width; x += square) {
            pen.fillStyle = glassColors[Math.floor(Math.random() * glassColors.length)];
            pen.fillRect(x + 0.75, y + 0.75, square - 1.5, square - 1.5);
        }
    }

    // Stone bars
    pen.fillStyle = "#13161b";
    for (let i = 1; i < 6; i++) {
        pen.fillRect((width / 6) * i - 4, i === 3 ? 0 : 200, 8, height);
    }
    pen.fillRect(0, 196, width, 8);
    pen.restore();

    const light = document.getElementById("glass-light");
    const lightPen = light.getContext("2d");
    lightPen.clearRect(0, 0, width, height);
    lightPen.drawImage(glass, 0, 0);
}

document.getElementById("shuffle").addEventListener("click", drawGlass);
drawGlass();

// ---------------------------------------------------------------
// War: the same houses, before and after
// ---------------------------------------------------------------

// Always gives the same "random" numbers, so both drawings match.
function fixedRandom(seed) {
    const value = Math.sin(seed * 127.1) * 43758.5453;
    return value - Math.floor(value);
}

function city(ruined) {
    let svg = "";
    let x = -400;
    for (let i = 0; x < 400; i++) {
        const width = 9 + fixedRandom(i) * 6;
        const wall = 13 + fixedRandom(i + 100) * 10;
        const isFree = x + width < -34 || x > 34;

        if (isFree && ruined) {
            const a = wall * (0.2 + fixedRandom(i + 200) * 0.7);
            const b = wall * (0.1 + fixedRandom(i + 300) * 0.4);
            const c = wall * (0.2 + fixedRandom(i + 400) * 0.8);
            svg += shape([[x, 0], [x, a], [x + width * 0.3, a * 0.8], [x + width * 0.45, b], [x + width * 0.75, b * 0.7], [x + width * 0.8, c], [x + width, c * 0.9], [x + width, 0]], "ruin");
        } else if (isFree) {
            svg += box(x, 0, width, wall, "house") + shape([[x, wall], [x + width, wall], [x + width / 2, wall + 9]], "house-roof");
            svg += box(x + width * 0.2, wall * 0.55, 1.8, 3, "ruin") + box(x + width * 0.62, wall * 0.55, 1.8, 3, "ruin");
        }
        x += width + 0.6;
    }
    return svg + westFront();
}

document.getElementById("city-before").innerHTML = city(false);
document.getElementById("city-after").innerHTML = city(true);

const warSlider = document.getElementById("war-slider");

// Moving right uncovers more of 1945, starting from the right edge.
function drawWar() {
    document.getElementById("city-after").style.clipPath = `inset(0 0 0 ${100 - warSlider.value}%)`;
}

warSlider.addEventListener("input", drawWar);
drawWar();

// ---------------------------------------------------------------
// Climb: scrolling moves the view up the tower
// ---------------------------------------------------------------

const PLATFORM = 97;
const TOP = 157;
const climb = document.getElementById("climb");
const climbDrawing = document.getElementById("climb-drawing");
const narrow = window.matchMedia("(max-width: 760px)");

climbDrawing.innerHTML = towerBottom(19) + towerTop(19) + box(-200, -60, 440, 60, "opening")
    + `<g id="climber"><path class="marker" d="M4 0 H34"/><circle class="climber" cx="19" cy="0" r="0.9"/></g>`;

const climbStories = [
    [0, "The stairs are a narrow stone spiral. There is no lift for visitors."],
    [22, "You pass the tall windows. The stone here is medieval."],
    [50, "The bells hang around here. St Peter's Bell is one of the largest swinging bells in the world."],
    [62, "From here up, the stone is from the 1800s."],
    [PLATFORM - 1, "The stairs end at about 97 metres. You can see the Rhine and the whole city."],
    [PLATFORM + 8, "But the tower keeps going. The spire is stone, and full of holes, so the wind blows through it."],
    [TOP - 4, "157 metres. This is the top."]
];

function drawClimb() {
    const distance = climb.offsetHeight - window.innerHeight;
    const done = Math.min(Math.max(-climb.getBoundingClientRect().top / distance, 0), 1);
    const height = done * TOP;
    const climberHeight = Math.min(height, PLATFORM);

    // On a phone the text covers the bottom, so the view sits lower.
    const x = narrow.matches ? 19 : 5;
    const y = narrow.matches ? -height + 9 : -height;
    climbDrawing.setAttribute("viewBox", `${x - 28} ${y - 28} 56 56`);
    document.getElementById("climber").setAttribute("transform", `translate(0 ${-climberHeight})`);

    document.getElementById("steps").textContent = Math.round((climberHeight / PLATFORM) * 533);
    const past = climbStories.filter((story) => story[0] <= height);
    document.getElementById("climb-story").textContent = past[past.length - 1][1];

    // The sky gets darker on the way up.
    document.querySelector(".stage").style.backgroundColor = `hsl(${200 + done * 25} ${28 + done * 14}% ${20 - done * 9}%)`;
}

window.addEventListener("scroll", drawClimb, { passive: true });
window.addEventListener("resize", function () {
    drawClimb();
    showBuilding(chosen);
});
drawClimb();
showBuilding(chosen);
