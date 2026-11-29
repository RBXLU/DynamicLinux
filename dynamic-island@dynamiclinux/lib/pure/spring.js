// Пружинная физика для анимаций острова (чистый модуль, без gi).
//
// В отличие от обычного easing пружину можно «перенацелить» посреди движения:
// она сохраняет скорость, поэтому быстрые наведения/уходы мыши не дают рывков.

// Коэффициент затухания для стилей анимации
const DAMPING_RATIO = {
    spring: 0.74, // лёгкий «перелёт», как у Dynamic Island в iPhone
    smooth: 1.0, // без перелёта
    bounce: 0.52,
    elastic: 0.36,
    linear: 1.0,
};

/**
 * Параметры пружины по стилю и «длительности» анимации.
 *
 * @param {string} style  spring | smooth | bounce | elastic | linear
 * @param {number} durationMs  примерное время, за которое пружина успокаивается
 * @returns {{stiffness: number, damping: number}}
 */
export function springParams(style, durationMs) {
    const zeta = DAMPING_RATIO[style] ?? DAMPING_RATIO.spring;
    const t = Math.max(0.05, durationMs / 1000);
    // Время успокоения (≈2 %): критическое затухание — ~5.8/ω, колебательное — 4/(ζω)
    const omega = zeta >= 0.7 ? 5.8 / t : 4 / (zeta * t);
    return {stiffness: omega * omega, damping: 2 * zeta * omega};
}

export class Spring {
    /**
     * @param {object} [p]
     * @param {number} [p.value]
     * @param {number} [p.stiffness]
     * @param {number} [p.damping]
     * @param {number} [p.precision]  точность, при которой пружина считается остановившейся
     */
    constructor(p = {}) {
        this.value = p.value ?? 0;
        this.target = this.value;
        this.velocity = 0;
        this.stiffness = p.stiffness ?? 170;
        this.damping = p.damping ?? 26;
        this.precision = p.precision ?? 0.3;
    }

    configure({stiffness, damping}) {
        this.stiffness = stiffness;
        this.damping = damping;
    }

    /** Мгновенно поставить значение без анимации. */
    jump(value) {
        this.value = this.target = value;
        this.velocity = 0;
    }

    get settled() {
        return Math.abs(this.velocity) < this.precision * 4 &&
            Math.abs(this.target - this.value) < this.precision;
    }

    /**
     * Продвинуть симуляцию.
     *
     * @param {number} dt  секунды
     * @returns {boolean} true — пружина остановилась
     */
    step(dt) {
        if (this.settled) {
            this.value = this.target;
            this.velocity = 0;
            return true;
        }
        // Мелкие шаги (полуявный Эйлер) — устойчиво даже при пропуске кадров
        let left = Math.min(dt, 0.1);
        while (left > 0) {
            const h = Math.min(left, 1 / 240);
            const force = -this.stiffness * (this.value - this.target) - this.damping * this.velocity;
            this.velocity += force * h;
            this.value += this.velocity * h;
            left -= h;
        }
        if (this.settled) {
            this.value = this.target;
            this.velocity = 0;
            return true;
        }
        return false;
    }
}

/**
 * Набор пружин с общими параметрами (x, y, ширина, высота, радиус…).
 */
export class SpringGroup {
    /**
     * @param {Object<string, number>} values  начальные значения
     * @param {{stiffness: number, damping: number}} params
     */
    constructor(values, params) {
        this.springs = {};
        for (const [k, v] of Object.entries(values))
            this.springs[k] = new Spring({value: v, ...params});
    }

    configure(params) {
        for (const s of Object.values(this.springs))
            s.configure(params);
    }

    setTargets(targets) {
        for (const [k, v] of Object.entries(targets))
            this.springs[k].target = v;
    }

    jump(values) {
        for (const [k, v] of Object.entries(values))
            this.springs[k].jump(v);
    }

    get values() {
        const out = {};
        for (const [k, s] of Object.entries(this.springs))
            out[k] = s.value;
        return out;
    }

    get settled() {
        return Object.values(this.springs).every(s => s.settled);
    }

    /** @returns {boolean} все пружины остановились */
    step(dt) {
        let done = true;
        for (const s of Object.values(this.springs))
            done = s.step(dt) && done;
        return done;
    }
}
