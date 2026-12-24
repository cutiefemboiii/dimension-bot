/* The demos on the home page. Everything runs in the browser; nothing is sent anywhere. */
const $ = id => document.getElementById(id);
const pickOne = list => list[Math.floor(Math.random() * list.length)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* the portal looks at you and likes being booped */
{
  const eyes = $("eyes"), portal = $("portal");
  if (!still) addEventListener("pointermove", e => {
    const r = portal.getBoundingClientRect();
    if (r.bottom < 0) return;
    const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height * .47), d = Math.hypot(x, y) || 1, m = Math.min(16, d / 18);
    eyes.setAttribute("transform", `translate(${x / d * m} ${y / d * m})`);
  }, { passive: true });
  const moods = ["Dimension is blushing ☺️", "Dimension is happy! ✨", "Dimension giggles teehee~", "Dimension winks 😉", "Dimension pouts 😤", "Dimension is dancing 💃", "Dimension is laughing 😂", "Dimension looks smug 😏"];
  let last = "";
  $("boop").addEventListener("click", () => { last = pickOne(moods.filter(m => m !== last)); $("say").textContent = last; });
}

/* anti-nuke */
{
  const rows = [...$("chans").children], alert = $("alert"), btn = $("nuke"), idle = alert.innerHTML;
  const wait = ms => new Promise(r => setTimeout(r, still ? ms / 3 : ms));
  const mark = (li, cls, text) => { li.className = cls; li.querySelector("i")?.remove(); if (text) { const i = document.createElement("i"); i.textContent = text; li.append(i); } };
  btn.addEventListener("click", async () => {
    btn.disabled = true; alert.className = "alert idle"; alert.innerHTML = idle; rows.forEach(r => mark(r, ""));
    const hit = rows.slice(1, 4);
    for (const li of hit) { await wait(520); mark(li, "gone", "deleted"); }
    await wait(500);
    alert.className = "alert";
    alert.innerHTML = "<b>🚨 Nuke attempt stopped</b><dl><dt>Who</dt><dd>@rogue-admin</dd><dt>What</dt><dd>3 channels deleted within 30 seconds</dd><dt>Action</dt><dd>Removed all their roles and timed them out for 1 day</dd></dl>";
    for (const li of hit) { await wait(620); mark(li, "back", "restored"); }
    alert.querySelector("dl").insertAdjacentHTML("beforeend", "<dt>Repaired</dt><dd>📁 Recreated 3 channels</dd>");
    btn.disabled = false; btn.textContent = "Try it again";
  });
}

/* welcome card */
{
  const draw = () => {
    const n = $("wn").value.trim() || "Mika";
    $("wat").textContent = "@" + n; $("wname").textContent = `Welcome, ${n}!`;
    $("wcard").style.setProperty("--c", document.querySelector("#wc input:checked").value);
  };
  $("wn").addEventListener("input", draw); $("wc").addEventListener("change", draw); draw();
}

/* role sets: the same names the bot creates with /rolemenu preset */
{
  const sets = {
    Pronouns: [1, "He/Him", "She/Her", "They/Them", "He/They", "She/They", "It/Its", "Any Pronouns", "Neopronouns", "Ask My Pronouns"],
    Hobbies: [1, "Gaming", "Art", "Music", "Anime", "Reading", "Writing", "Movies & TV", "Sports", "Fitness", "Cooking", "Photography", "Coding"],
    Platforms: [1, "PC", "PlayStation", "Xbox", "Nintendo Switch", "Mobile", "VR"],
    Notifications: [1, "Announcement Ping", "Event Ping", "Giveaway Ping", "Poll Ping", "Partner Ping", "Chat Revive Ping"],
    "DM status": [0, "DMs Open", "DMs Closed", "Ask to DM"]
  };
  const mine = new Set(["They/Them", "Anime"]); let open = "Pronouns";
  const button = (text, on, go) => { const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.setAttribute("aria-pressed", on); b.addEventListener("click", go); return b; };
  const say = () => { $("have").textContent = "Your roles: " + ([...mine].join(", ") || "none yet"); };
  const chips = () => {
    const [many, ...names] = sets[open];
    $("chips").replaceChildren(...names.map(n => button(n, mine.has(n), e => {
      const had = mine.has(n);
      if (!many) names.forEach(x => mine.delete(x));
      had ? mine.delete(n) : mine.add(n);
      [...$("chips").children].forEach((b, i) => b.setAttribute("aria-pressed", mine.has(names[i]))); say();
    })));
  };
  const tabs = Object.keys(sets).map(t => button(t, t === open, () => { open = t; tabs.forEach(b => b.setAttribute("aria-pressed", b.textContent === t)); chips(); }));
  $("tabs").append(...tabs); chips(); say();
}

/* levels: the bot's own curve, 20 XP for an average message */
{
  const need = l => 5 * l * l + 50 * l + 100;
  const draw = () => {
    const n = +$("msgs").value; let xp = n * 20, l = 0;
    while (xp >= need(l)) xp -= need(l++);
    $("mc").textContent = n.toLocaleString("en"); $("lv").textContent = l;
    $("xpt").textContent = `${xp.toLocaleString("en")} / ${need(l).toLocaleString("en")} XP`; $("xpb").style.width = xp / need(l) * 100 + "%";
    $("unl").textContent = l < 2 ? "With the media lock on, GIFs unlock at level 2 and pictures at level 5." : l < 5 ? "GIFs are unlocked. Pictures and videos follow at level 5." : "GIFs, pictures and videos are unlocked. You can change both levels or leave the lock off.";
  };
  $("msgs").addEventListener("input", draw); draw();
}

/* the little chat: same answers as the real commands */
{
  const ball = ["It is certain.", "Without a doubt.", "Yes, definitely.", "You may rely on it.", "Most likely.", "Outlook good.", "Signs point to yes.", "Reply hazy, try again.", "Ask again later.", "Better not tell you now.", "Cannot predict now.", "Don't count on it.", "My reply is no.", "My sources say no.", "Outlook not so good.", "Very doubtful."];
  const does = { hug: ["hugs", "hugs"], pat: ["pats", "pats"], cuddle: ["cuddles", "cuddles"], bonk: ["bonks", "bonks"], poke: ["pokes", "pokes"], highfive: ["high-fives", "high fives"], boop: null };
  const count = { "hugsMika": 11 }, roll = n => 1 + Math.floor(Math.random() * n);
  const cmds = {
    "8ball": a => a ? `🎱 **${a}**\n${pickOne(ball)}` : "Ask me something, like: /8ball will it snow?",
    coinflip: () => `🪙 **${pickOne(["Heads", "Tails"])}!**`,
    roll: a => { const s = Math.min(1000, Math.max(2, parseInt(a) || 6)); return `🎲 ${roll(s)}`; },
    choose: a => { const o = a.split(",").map(x => x.trim()).filter(Boolean); return o.length < 2 ? "Give me at least two options separated by commas." : `🤔 I choose… **${pickOne(o)}**`; },
    rps: a => { const beats = { rock: "scissors", paper: "rock", scissors: "paper" }, c = a.toLowerCase(); if (!beats[c]) return "Pick one: /rps rock, /rps paper or /rps scissors"; const m = pickOne(Object.keys(beats)); return `You: **${c}** · Me: **${m}** → ${m === c ? "It's a tie!" : beats[c] === m ? "You win! 🎉" : "I win! 😼"}`; },
    interact: a => { const [k, ...r] = a.split(/\s+/), d = does[k?.toLowerCase()], who = (r.join(" ") || "Dimension").replace(/^@/, ""); if (!d) return "In this demo: hug, pat, cuddle, bonk, poke or highfive."; const n = count[d[1] + who] = (count[d[1] + who] || 0) + 1; return { em: `**You** ${d[0]} **${who}**`, foot: `You → ${who}: ${n} ${d[1]}` }; },
    daily: () => `🎁 You claimed 🪙 ${roll(100) + 100}!`,
    help: () => "Here you can try /8ball, /interact, /roll, /coinflip, /choose and /rps. On Discord, /help lists everything."
  };
  delete cmds.daily; delete does.boop;
  const box = $("chat");
  const rich = (el, text) => text.split("**").forEach((t, i) => { if (!t) return; if (i % 2) { const b = document.createElement("b"); b.textContent = t; el.append(b); } else el.append(t); });
  const add = (who, text) => {
    const row = document.createElement("div"), bot = who === "Dimension", av = document.createElement(bot ? "img" : "span"), name = document.createElement("b"), out = document.createElement("div");
    av.className = "av"; if (bot) { av.src = "avatar.png"; av.alt = ""; } else av.textContent = who[0];
    name.className = "who" + (bot ? " bot" : ""); name.textContent = who; out.className = "out";
    if (text.em) { const e = document.createElement("div"), s = document.createElement("small"); e.className = "em"; rich(e, text.em); s.textContent = text.foot; e.append(document.createElement("br"), s); out.append(e); } else rich(out, text);
    row.append(av, name, out); box.append(row); while (box.children.length > 40) box.firstChild.remove(); box.scrollTop = box.scrollHeight;
  };
  const run = line => {
    line = line.trim(); if (!line) return;
    add("You", line);
    const m = line.match(/^[/.](\S+)\s*(.*)$/), f = m && Object.hasOwn(cmds, m[1].toLowerCase()) && cmds[m[1].toLowerCase()];
    add("Dimension", f ? f(m[2].trim()) : m ? "That one needs a real server. Look it up in the command list, or try /help here." : "Commands start with a slash. Try /help.");
  };
  $("cf").addEventListener("submit", e => { e.preventDefault(); run($("ci").value); $("ci").value = ""; });
  for (const c of ["/interact hug Mika", "/8ball should we get pizza?", "/rps rock", "/choose movie, game night", "/roll 20"]) { const b = document.createElement("button"); b.type = "button"; b.textContent = c; b.addEventListener("click", () => run(c)); $("quick").append(b); }
  run("/interact hug Mika"); run("/8ball is this server the best?");
}
