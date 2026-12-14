(function () {
  document.querySelectorAll("[data-demo]").forEach(function (form) {
    var params = new URLSearchParams(window.location.search);
    ["company", "name", "email", "phone", "need"].forEach(function (key) {
      var field = form.elements[key];
      var value = params.get(key);
      if (field && value) field.value = value;
    });

    form.addEventListener("submit", function (event) {
      if (!form.checkValidity()) return;
      event.preventDefault();

      var button = form.querySelector("button[type=submit]");
      var sent = form.querySelector("[data-sent]");
      var error = form.querySelector("[data-error]");
      if (sent) sent.hidden = true;
      if (error) error.hidden = true;
      if (button) button.disabled = true;

      fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { "accept": "application/json" }
      }).then(function (response) {
        return response.json().then(function (body) {
          if (!response.ok || !body || body.ok !== true) throw new Error("send");
        });
      }).then(function () {
        form.reset();
        if (sent) sent.hidden = false;
      }).catch(function () {
        if (error) error.hidden = false;
      }).then(function () {
        if (button) button.disabled = false;
      });
    });
  });
})();
