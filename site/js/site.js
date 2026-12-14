
document.querySelectorAll("form[data-mailto]").forEach(function (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var lines = [];
    var data = new FormData(form);
    data.forEach(function (value, key) {
      lines.push(key + ": " + String(value).trim());
    });
    var subject = form.getAttribute("data-subject") || "Website message";
    var address = form.getAttribute("data-mailto");
    var note = form.querySelector("[data-form-note]");
    if (note) note.hidden = false;
    window.location.href = "mailto:" + address
      + "?subject=" + encodeURIComponent(subject)
      + "&body=" + encodeURIComponent(lines.join("\n"));
  });
});
