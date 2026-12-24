/* The public bot's Application ID. Every "Add to Discord" button then opens
   Discord's invite page. It isn't secret: it's the number in the link that /invite gives you.
   If you empty it, the buttons lead to the "Add Dimension" step in the guide. */
const APP_ID = "1583108532784595076";

{
  const base = "https://discord.com/oauth2/authorize?client_id=" + APP_ID;
  const links = { invite: base + "&permissions=564359660563702&scope=bot+applications.commands", user: base + "&integration_type=1&scope=applications.commands" };
  if (/^\d{15,21}$/.test(APP_ID)) {
    for (const a of document.querySelectorAll("[data-invite]")) a.href = links.invite;
    for (const a of document.querySelectorAll("[data-user]")) { a.href = links.user; a.hidden = false; }
    for (const e of document.querySelectorAll("[data-with-id]")) e.hidden = false;
    for (const e of document.querySelectorAll("[data-without-id]")) e.hidden = true;
  }
}
