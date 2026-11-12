// ----------------------------------------------------
// BALLY BASIC — clean-room interpreter
//
// Written from the description given in "PIX-ART" by Frank Dietrich & Zsuzsanna Molnar,
// Computer Graphics and Art, Yearbook vol.5 (1980-1981), p.4-13, completed with the
// usual Palo Alto Tiny BASIC conventions (BALLY BASIC is a Tiny BASIC extended by Jay Fenton).
// No ROM, no hardware emulation : only the language and the 160 x 88 screen.
//
// Screen   : 160 x 88 pixels, origin at the center, X -80..79, Y -44..43 (Y up), 2 colors.
// Numbers  : 16 bit signed integers. Variables A..Z, array @(i).
// Graphics : LINE X,Y,P  draws from the last point to (X,Y)
//            BOX X,Y,A,B,P  solid rectangle centered on (X,Y), width A, height B
//            P (pen) : 1 foreground, 2 background, 3 reverse (XOR), 0 or 4 move / no drawing
// Specials : RM remainder of the last division, PX(X,Y) pixel state, RND(N) 1..N,
//            FC / BC foreground / background colors (kept for compatibility).
// PRINT    : writes on the bottom text line, a new line scrolls the whole picture 8 pixels up.
// ----------------------------------------------------

class BallyError extends Error
{
    constructor(message, lineNumber)
    {
        super(message);
        this.lineNumber = lineNumber;
    }
}

// ----------------------------------------------------
class BallyScreen
{
    static W = 160;
    static H = 88;

    constructor()
    {
        this.pix     = new Uint8Array(BallyScreen.W * BallyScreen.H);
        this.penX    = 0;
        this.penY    = 0;
        this.textCol = 0;
        this.dirty   = true;
    }

    // ----------------------------------------------------
    clear()
    {
        this.pix.fill(0);
        this.penX    = 0;
        this.penY    = 0;
        this.textCol = 0;
        this.dirty   = true;
    }

    // ----------------------------------------------------
    // (x,y) in Bally coordinates → index, -1 when outside
    index(x, y)
    {
        const c = x + 80, r = 43 - y;
        if (c < 0 || c >= BallyScreen.W || r < 0 || r >= BallyScreen.H) return -1;
        return r * BallyScreen.W + c;
    }

    // ----------------------------------------------------
    get(x, y)
    {
        const i = this.index(x, y);
        return i < 0 ? 0 : this.pix[i];
    }

    // ----------------------------------------------------
    plot(x, y, pen)
    {
        const i = this.index(x, y);
        if (i < 0) return;
        if      (pen === 1) this.pix[i] = 1;
        else if (pen === 2) this.pix[i] = 0;
        else if (pen === 3) this.pix[i] ^= 1;
    }

    // ----------------------------------------------------
    // Bresenham from the current point, both ends included. Returns the number of pixels visited.
    line(x, y, pen)
    {
        if (pen === 0 || pen === 4 || pen < 0 || pen > 4)
        {
            this.penX = x; this.penY = y;
            return 0;
        }
        let x0 = this.penX, y0 = this.penY;
        const dx = Math.abs(x - x0), sx = x0 < x ? 1 : -1;
        const dy = -Math.abs(y - y0), sy = y0 < y ? 1 : -1;
        let err = dx + dy, n = 0;
        for (;;)
        {
            this.plot(x0, y0, pen); n++;
            if (x0 === x && y0 === y) break;
            const e2 = 2 * err;
            if (e2 >= dy) { err += dy; x0 += sx; }
            if (e2 <= dx) { err += dx; y0 += sy; }
        }
        this.penX = x; this.penY = y;
        this.dirty = true;
        return n;
    }

    // ----------------------------------------------------
    // Solid box centered on (x,y) : columns x-floor(w/2) .. +w-1, rows y-floor(h/2) .. +h-1
    box(x, y, w, h, pen)
    {
        if (w <= 0 || h <= 0 || pen === 0 || pen === 4) return 0;
        const x0 = x - Math.floor(w / 2), y0 = y - Math.floor(h / 2);
        for (let j = 0; j < h; j++)
            for (let i = 0; i < w; i++)
                this.plot(x0 + i, y0 + j, pen);
        this.dirty = true;
        return w * h;
    }

    // ----------------------------------------------------
    scroll(n = 8)
    {
        const W = BallyScreen.W;
        this.pix.copyWithin(0, n * W);
        this.pix.fill(0, (BallyScreen.H - n) * W);
        this.dirty = true;
    }

    // ----------------------------------------------------
    // Text on the bottom line (8 pixels high), 6 pixels per character
    putChar(ch)
    {
        const glyph = BallyScreen.FONT[ch.toUpperCase()] || BallyScreen.FONT['?'];
        const x0 = -80 + this.textCol * 6, yTop = -37;
        if (this.textCol >= 26) return;
        for (let r = 0; r < 7; r++)
            for (let c = 0; c < 5; c++)
                if (glyph[r] & (16 >> c)) this.plot(x0 + c, yTop - r, 1);
        this.textCol++;
        this.dirty = true;
    }

    // ----------------------------------------------------
    newLine()
    {
        this.scroll(8);
        this.textCol = 0;
    }
}

// 5 x 7 font, one number per row (5 bits)
BallyScreen.FONT = (() =>
{
    const src = {
        ' ':'0,0,0,0,0,0,0', '0':'14,17,19,21,25,17,14', '1':'4,12,4,4,4,4,14', '2':'14,17,1,2,4,8,31',
        '3':'31,2,4,2,1,17,14', '4':'2,6,10,18,31,2,2', '5':'31,16,30,1,1,17,14', '6':'6,8,16,30,17,17,14',
        '7':'31,1,2,4,8,8,8', '8':'14,17,17,14,17,17,14', '9':'14,17,17,15,1,2,12',
        'A':'14,17,17,31,17,17,17', 'B':'30,17,17,30,17,17,30', 'C':'14,17,16,16,16,17,14', 'D':'28,18,17,17,17,18,28',
        'E':'31,16,16,30,16,16,31', 'F':'31,16,16,30,16,16,16', 'G':'14,17,16,23,17,17,15', 'H':'17,17,17,31,17,17,17',
        'I':'14,4,4,4,4,4,14', 'J':'7,2,2,2,2,18,12', 'K':'17,18,20,24,20,18,17', 'L':'16,16,16,16,16,16,31',
        'M':'17,27,21,21,17,17,17', 'N':'17,17,25,21,19,17,17', 'O':'14,17,17,17,17,17,14', 'P':'30,17,17,30,16,16,16',
        'Q':'14,17,17,17,21,18,13', 'R':'30,17,17,30,20,18,17', 'S':'15,16,16,14,1,1,30', 'T':'31,4,4,4,4,4,4',
        'U':'17,17,17,17,17,17,14', 'V':'17,17,17,17,17,10,4', 'W':'17,17,17,21,21,21,10', 'X':'17,17,10,4,10,17,17',
        'Y':'17,17,10,4,4,4,4', 'Z':'31,1,2,4,8,16,31', '.':'0,0,0,0,0,12,12', ',':'0,0,0,0,12,4,8',
        ':':'0,12,12,0,12,12,0', '-':'0,0,0,31,0,0,0', '+':'0,4,4,31,4,4,0', '=':'0,0,31,0,31,0,0',
        '?':'14,17,1,2,4,0,4', '!':'4,4,4,4,4,0,4', '"':'10,10,10,0,0,0,0', '(':'2,4,8,8,8,4,2',
        ')':'8,4,2,2,2,4,8', '/':'0,1,2,4,8,16,0', '*':'0,4,21,14,21,4,0', '<':'2,4,8,16,8,4,2',
        '>':'8,4,2,1,2,4,8', '#':'10,10,31,10,31,10,10', "'":'4,4,8,0,0,0,0',
    };
    const font = {};
    for (const k in src) font[k] = src[k].split(',').map(Number);
    return font;
})();

// ----------------------------------------------------
class BallyBasic
{
    static KEYWORDS  = ['PRINT', 'IF', 'THEN', 'GOTO', 'GOSUB', 'RETURN', 'FOR', 'TO', 'STEP', 'NEXT',
                        'STOP', 'END', 'CLEAR', 'LINE', 'BOX', 'REM', 'LET', 'INPUT', 'RUN'];
    static FUNCTIONS = ['RND', 'PX', 'ABS'];
    static SPECIALS  = ['RM', 'FC', 'BC'];

    // Estimated cost (virtual milliseconds) used for the "1980" speed : calibrated so that MOD takes
    // about 15 minutes and SUN a few seconds, as reported in the article. Scrolling the whole picture
    // (new line of PRINT) has no figure in the article : estimated, a few lines per second.
    static COST = { statement : 0.4, addsub : 1.0, muldiv : 15.0, pixel : 0.01, scroll : 250.0 };

    constructor(screen, opts = {})
    {
        this.screen  = screen;
        this.input   = opts.input || (name => 0);
        this.seed    = opts.seed ?? 1;
        this.lines   = [];          // [{num, toks, src}] sorted
        this.state   = 'idle';      // idle | running | stopped | error | done
        this.error   = null;
        this.reset();
    }

    // ----------------------------------------------------
    reset()
    {
        this.vars       = new Int16Array(26);
        this.arr        = new Map();
        this.rm         = 0;
        this.fc         = 7;
        this.bc         = 0;
        this.forStack   = [];
        this.gosubStack = [];
        this.li         = 0;
        this.p          = 0;
        this.toks       = null;
        this.vtime      = 0;        // virtual time (ms)
        this.vtarget    = null;     // virtual time to reach, carried between exec() calls
        this.count      = 0;        // executed statements
        this.rngState   = (this.seed >>> 0) || 1;
    }

    // ----------------------------------------------------
    // Tokenizer
    // ----------------------------------------------------
    static tokenize(text)
    {
        const toks = [];
        let i = 0;
        const s = text.replace(/[ØøΦ]/g, '0');
        while (i < s.length)
        {
            const ch = s[i];
            if (ch === ' ' || ch === '\t') { i++; continue; }
            if (/[0-9]/.test(ch))
            {
                let j = i;
                while (j < s.length && /[0-9]/.test(s[j])) j++;
                toks.push({ t:'num', v:parseInt(s.slice(i, j), 10) });
                i = j; continue;
            }
            if (ch === '"')
            {
                const j = s.indexOf('"', i + 1);
                const end = j < 0 ? s.length : j;
                toks.push({ t:'str', v:s.slice(i + 1, end) });
                i = end + 1; continue;
            }
            if (/[A-Za-z]/.test(ch))
            {
                let j = i;
                while (j < s.length && /[A-Za-z]/.test(s[j])) j++;
                const word = s.slice(i, j).toUpperCase();
                for (const tok of BallyBasic.splitWord(word))
                {
                    toks.push(tok);
                    if (tok.t === 'kw' && tok.v === 'REM')
                    {
                        toks.push({ t:'str', v:s.slice(j).trim() });
                        return toks;
                    }
                }
                i = j; continue;
            }
            const two = s.slice(i, i + 2);
            if (two === '<=' || two === '>=' || two === '<>' || two === '><')
            {
                toks.push({ t:'op', v:two === '><' ? '<>' : two });
                i += 2; continue;
            }
            if ('+-*/=<>#(),;:@'.includes(ch))
            {
                toks.push({ t:'op', v:ch === '#' ? '<>' : ch });
                i++; continue;
            }
            throw new BallyError(`unexpected character "${ch}"`);
        }
        return toks;
    }

    // ----------------------------------------------------
    // "IFN" → IF N, "STEPS" → STEP S… (Tiny BASIC accepts words without spaces)
    static splitWord(word)
    {
        const out = [];
        const names = [...BallyBasic.KEYWORDS.map(v => ({ t:'kw', v })),
                       ...BallyBasic.FUNCTIONS.map(v => ({ t:'fn', v })),
                       ...BallyBasic.SPECIALS.map(v => ({ t:'sv', v }))]
                      .sort((a, b) => b.v.length - a.v.length);
        while (word.length)
        {
            if (word.length === 1) { out.push({ t:'var', v:word }); break; }
            const m = names.find(n => word.startsWith(n.v));
            if (m) { out.push({ t:m.t, v:m.v }); word = word.slice(m.v.length); }
            else   { out.push({ t:'var', v:word[0] }); word = word.slice(1); }
        }
        return out;
    }

    // ----------------------------------------------------
    // Load a program. Returns a list of {lineNumber, message} for lines that cannot be tokenized.
    load(source)
    {
        const map = new Map(), errors = [];
        source.split(/\r?\n/).forEach((raw, k) =>
        {
            const src = raw.replace(/[ØøΦ]/g, '0').trim();
            if (!src) return;
            const m = src.match(/^(\d+)\s*(.*)$/);
            if (!m) { errors.push({ lineNumber:null, message:`line ${k + 1} has no line number` }); return; }
            const num = parseInt(m[1], 10);
            try { map.set(num, { num, toks:BallyBasic.tokenize(m[2]), src:m[2] }); }
            catch (e) { errors.push({ lineNumber:num, message:e.message }); }
        });
        this.lines = [...map.values()].sort((a, b) => a.num - b.num);
        this.state = 'idle';
        return errors;
    }

    // ----------------------------------------------------
    run()
    {
        this.reset();
        this.error = null;
        this.state = this.lines.length ? 'running' : 'done';
        this.toks  = this.lines.length ? this.lines[0].toks : null;
    }

    // ----------------------------------------------------
    stop()
    {
        if (this.state === 'running') this.state = 'stopped';
    }

    // ----------------------------------------------------
    // Executes statements until the virtual budget (ms) or the wall clock budget is spent.
    exec(virtualBudget, wallBudget = 25)
    {
        if (this.state !== 'running') return this.state;
        // the virtual clock target carries over from one call to the next, so that a costly statement
        // (a scroll) is paid for by the following calls instead of being forgotten
        if (this.vtarget == null || !Number.isFinite(virtualBudget)) this.vtarget = this.vtime;
        if (Number.isFinite(virtualBudget)) this.vtarget = Math.min(this.vtarget + virtualBudget, this.vtime + 1000);
        const vEnd = Number.isFinite(virtualBudget) ? this.vtarget : Infinity, t0 = performance.now();
        let n = 0;
        try
        {
            while (this.state === 'running' && this.vtime < vEnd)
            {
                this.statement();
                if ((++n & 255) === 0 && performance.now() - t0 > wallBudget) break;
            }
        }
        catch (e)
        {
            this.state = 'error';
            this.error = e instanceof BallyError ? e : new BallyError(e.message);
            if (this.error.lineNumber == null && this.lines[this.li]) this.error.lineNumber = this.lines[this.li].num;
        }
        return this.state;
    }

    // ----------------------------------------------------
    // Program counter helpers
    // ----------------------------------------------------
    peek()        { return this.toks[this.p]; }
    next()        { return this.toks[this.p++]; }
    atEnd()       { return this.p >= this.toks.length || this.isOp(':'); }
    isOp(v)       { const t = this.toks[this.p]; return t && t.t === 'op' && t.v === v; }
    isKw(v)       { const t = this.toks[this.p]; return t && t.t === 'kw' && t.v === v; }

    expectOp(v)
    {
        if (!this.isOp(v)) throw new BallyError(`"${v}" expected`);
        this.p++;
    }

    // ----------------------------------------------------
    gotoLine(num)
    {
        const k = this.lines.findIndex(l => l.num === num);
        if (k < 0) throw new BallyError(`no line ${num}`);
        this.li = k; this.p = 0; this.toks = this.lines[k].toks;
    }

    // ----------------------------------------------------
    nextLine()
    {
        this.li++; this.p = 0;
        if (this.li >= this.lines.length) { this.state = 'done'; this.toks = null; return; }
        this.toks = this.lines[this.li].toks;
    }

    // ----------------------------------------------------
    endStatement()
    {
        if (this.state !== 'running') return;
        if (this.isOp(':')) { this.p++; if (this.p >= this.toks.length) this.nextLine(); return; }
        if (this.p < this.toks.length) throw new BallyError('unexpected "' + this.peek().v + '"');
        this.nextLine();
    }

    // ----------------------------------------------------
    static wrap(v)
    {
        v = Math.trunc(v);
        return ((v + 32768) & 0xFFFF) - 32768;
    }

    // ----------------------------------------------------
    random(n)
    {
        // mulberry32, seeded : the same seed always gives the same picture
        let t = (this.rngState = (this.rngState + 0x6D2B79F5) >>> 0);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        return n > 0 ? 1 + Math.floor(r * n) : 0;
    }

    // ----------------------------------------------------
    // Statements
    // ----------------------------------------------------
    statement()
    {
        if (this.p >= this.toks.length) { this.nextLine(); return; }
        this.vtime += BallyBasic.COST.statement;
        this.count++;
        const t = this.peek();

        if (t.t === 'kw')
        {
            this.p++;
            switch (t.v)
            {
                case 'REM'    : this.nextLine(); return;
                case 'LET'    : this.assignment(); break;
                case 'PRINT'  : this.print(); break;
                case 'IF'     : this.ifStatement(); return;
                case 'GOTO'   : this.gotoLine(this.expr()); return;
                case 'GOSUB'  :
                {
                    const target = this.expr();
                    if (this.gosubStack.length > 64) throw new BallyError('GOSUB stack overflow');
                    this.gosubStack.push({ li:this.li, p:this.p });
                    this.gotoLine(target);
                    return;
                }
                case 'RETURN' :
                {
                    const r = this.gosubStack.pop();
                    if (!r) throw new BallyError('RETURN without GOSUB');
                    this.li = r.li; this.p = r.p; this.toks = this.lines[this.li].toks;
                    break;
                }
                case 'FOR'    : this.forStatement(); break;
                case 'NEXT'   : if (this.nextStatement()) return; break;
                case 'STOP'   :
                case 'END'    : this.state = 'done'; return;
                case 'CLEAR'  : this.screen.clear(); break;
                case 'RUN'    : this.run(); return;
                case 'LINE'   :
                {
                    const x = this.expr(); this.expectOp(',');
                    const y = this.expr(); this.expectOp(',');
                    const pen = this.expr();
                    this.vtime += BallyBasic.COST.pixel * this.screen.line(x, y, pen);
                    break;
                }
                case 'BOX'    :
                {
                    const a = [this.expr()];
                    for (let k = 0; k < 4; k++) { this.expectOp(','); a.push(this.expr()); }
                    this.vtime += BallyBasic.COST.pixel * this.screen.box(...a);
                    break;
                }
                case 'INPUT'  :
                {
                    do
                    {
                        const v = this.next();
                        if (!v || v.t !== 'var') throw new BallyError('variable expected after INPUT');
                        this.vars[v.v.charCodeAt(0) - 65] = BallyBasic.wrap(Number(this.input(v.v)) || 0);
                    } while (this.isOp(',') && ++this.p);
                    break;
                }
                default : throw new BallyError(`"${t.v}" cannot start a statement`);
            }
            this.endStatement();
            return;
        }
        this.assignment();
        this.endStatement();
    }

    // ----------------------------------------------------
    assignment()
    {
        const t = this.next();
        if (!t) throw new BallyError('assignment expected');
        if (t.t === 'var')
        {
            this.expectOp('=');
            this.vars[t.v.charCodeAt(0) - 65] = this.expr();
        }
        else if (t.t === 'op' && t.v === '@')
        {
            this.expectOp('('); const i = this.expr(); this.expectOp(')');
            this.expectOp('=');
            this.arr.set(i, this.expr());
        }
        else if (t.t === 'sv' && (t.v === 'FC' || t.v === 'BC'))
        {
            this.expectOp('=');
            this[t.v.toLowerCase()] = this.expr();
        }
        else throw new BallyError(`cannot assign "${t.v}"`);
    }

    // ----------------------------------------------------
    print()
    {
        let newline = true;
        while (!this.atEnd())
        {
            newline = true;
            if (this.isOp(';')) { this.p++; newline = false; continue; }
            if (this.isOp(',')) { this.p++; newline = false; this.screen.textCol = (Math.floor(this.screen.textCol / 8) + 1) * 8; continue; }
            const t = this.peek();
            const text = t.t === 'str' ? (this.p++, t.v) : String(this.expr());
            for (const ch of text) this.screen.putChar(ch);
        }
        if (newline)
        {
            this.screen.newLine();
            this.vtime += BallyBasic.COST.scroll;
        }
    }

    // ----------------------------------------------------
    ifStatement()
    {
        const cond = this.expr();
        const hasThen = this.isKw('THEN');
        if (hasThen) this.p++;
        if (!cond) { this.nextLine(); return; }
        const t = this.peek();
        if (t && t.t === 'num' && (hasThen || this.p + 1 >= this.toks.length)) { this.gotoLine(t.v); return; }
        // the rest of the line is executed as a new statement
    }

    // ----------------------------------------------------
    forStatement()
    {
        const v = this.next();
        if (!v || v.t !== 'var') throw new BallyError('variable expected after FOR');
        this.expectOp('=');
        const k = v.v.charCodeAt(0) - 65;
        this.vars[k] = this.expr();
        if (!this.isKw('TO')) throw new BallyError('TO expected');
        this.p++;
        const limit = this.expr();
        let step = 1;
        if (this.isKw('STEP')) { this.p++; step = this.expr(); }
        this.forStack = this.forStack.filter(f => f.k !== k);
        // the loop body starts after this statement
        let p = this.p;
        if (this.isOp(':')) p++;
        this.forStack.push({ k, limit, step, li:this.li, p });
    }

    // ----------------------------------------------------
    // Returns true when it jumped back into the loop
    nextStatement()
    {
        let k = -1;
        const t = this.peek();
        if (t && t.t === 'var') { this.p++; k = t.v.charCodeAt(0) - 65; }
        let f;
        if (k < 0) f = this.forStack[this.forStack.length - 1];
        else
        {
            while (this.forStack.length && this.forStack[this.forStack.length - 1].k !== k) this.forStack.pop();
            f = this.forStack[this.forStack.length - 1];
        }
        if (!f) throw new BallyError('NEXT without FOR');
        const v = this.vars[f.k] + f.step;
        this.vars[f.k] = v;
        const over = f.step >= 0 ? v > f.limit : v < f.limit;
        if (over) { this.forStack.pop(); return false; }
        this.li = f.li; this.toks = this.lines[f.li].toks; this.p = f.p;
        if (this.p >= this.toks.length) this.nextLine();
        return true;
    }

    // ----------------------------------------------------
    // Expressions (integers, relational operators give 1 / 0)
    // ----------------------------------------------------
    expr()
    {
        let a = this.additive();
        const t = this.peek();
        if (t && t.t === 'op' && ['=', '<', '>', '<=', '>=', '<>'].includes(t.v))
        {
            this.p++;
            const b = this.additive();
            switch (t.v)
            {
                case '='  : a = a === b; break;
                case '<'  : a = a <  b;  break;
                case '>'  : a = a >  b;  break;
                case '<=' : a = a <= b;  break;
                case '>=' : a = a >= b;  break;
                case '<>' : a = a !== b; break;
            }
            a = a ? 1 : 0;
        }
        return a;
    }

    // ----------------------------------------------------
    additive()
    {
        let a = this.term();
        while (this.isOp('+') || this.isOp('-'))
        {
            const op = this.next().v, b = this.term();
            this.vtime += BallyBasic.COST.addsub;
            a = BallyBasic.wrap(op === '+' ? a + b : a - b);
        }
        return a;
    }

    // ----------------------------------------------------
    term()
    {
        let a = this.unary();
        while (this.isOp('*') || this.isOp('/'))
        {
            const op = this.next().v, b = this.unary();
            this.vtime += BallyBasic.COST.muldiv;
            if (op === '*') a = BallyBasic.wrap(a * b);
            else
            {
                if (b === 0) throw new BallyError('division by zero');
                const q = Math.trunc(a / b);
                this.rm = BallyBasic.wrap(a - q * b);
                a = BallyBasic.wrap(q);
            }
        }
        return a;
    }

    // ----------------------------------------------------
    unary()
    {
        if (this.isOp('-')) { this.p++; return BallyBasic.wrap(-this.unary()); }
        if (this.isOp('+')) { this.p++; return this.unary(); }
        return this.primary();
    }

    // ----------------------------------------------------
    primary()
    {
        const t = this.next();
        if (!t) throw new BallyError('expression expected');
        if (t.t === 'num') return BallyBasic.wrap(t.v);
        if (t.t === 'var') return this.vars[t.v.charCodeAt(0) - 65];
        if (t.t === 'sv')  return t.v === 'RM' ? this.rm : this[t.v.toLowerCase()];
        if (t.t === 'op' && t.v === '(') { const v = this.expr(); this.expectOp(')'); return v; }
        if (t.t === 'op' && t.v === '@') { this.expectOp('('); const i = this.expr(); this.expectOp(')'); return this.arr.get(i) || 0; }
        if (t.t === 'fn')
        {
            this.expectOp('(');
            const a = this.expr();
            let v;
            if (t.v === 'PX') { this.expectOp(','); const b = this.expr(); v = this.screen.get(a, b); }
            else if (t.v === 'RND') v = this.random(a);
            else v = Math.abs(a);
            this.expectOp(')');
            return BallyBasic.wrap(v);
        }
        throw new BallyError(`unexpected "${t.v}"`);
    }
}
