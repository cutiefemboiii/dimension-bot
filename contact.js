// Fills in the contact link: on GitHub Pages it points to this website's GitHub repository.
(function () {
  var host = location.hostname, parts = location.pathname.split("/").filter(Boolean);
  if (!/\.github\.io$/.test(host)) return;
  var user = host.replace(/\.github\.io$/, "");
  var repo = (parts.length && !/\.html$/.test(parts[0])) ? parts[0] : host;
  var url = "https://github.com/" + user + "/" + repo + "/issues";
  document.querySelectorAll("[data-contact]").forEach(function (a) { a.href = url; a.textContent = url.replace("https://", ""); });
})();
