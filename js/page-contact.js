/* ============================================================
   page-contact.js — page script for contact.html
   (extracted from inline <script> blocks)
   11 Dec 2026: "Feedback on this website" box. Feedback alone sends with
   no other field required; a normal message still needs name, email,
   subject and message. The email subject says when it is website feedback.
   ============================================================ */
(function () {
      var form = document.getElementById('contactForm');
      if (!form) return;

      var fields = ['cf_name', 'cf_email', 'cf_subject', 'cf_message'].map(function (id) {
        return document.getElementById(id);
      });
      var feedbackEl = document.getElementById('cf_feedback');

      // Arriving from a short-link card (contact.html#feedback): put the cursor in the feedback box.
      if (location.hash === '#feedback' && feedbackEl) {
        setTimeout(function () { feedbackEl.focus({ preventScroll: true }); }, 300);
      }

      form.addEventListener('submit', async function (e) {
        e.preventDefault();

        var nameVal     = document.getElementById('cf_name').value.trim();
        var emailVal    = document.getElementById('cf_email').value.trim();
        var subjectVal  = document.getElementById('cf_subject').value.trim();
        var messageVal  = document.getElementById('cf_message').value.trim();
        var feedbackVal = feedbackEl ? feedbackEl.value.trim() : '';
        var serviceEl   = document.getElementById('cf_service');
        var serviceVal  = serviceEl ? serviceEl.value : '';
        var submitBtn   = document.getElementById('submitBtn');
        var successMsg  = document.getElementById('formSuccess');
        var errorMsg    = document.getElementById('formError');

        // Feedback only: nothing else is required. Otherwise the usual four fields are.
        var feedbackOnly = feedbackVal && !nameVal && !emailVal && !subjectVal && !messageVal;
        for (var i = 0; i < fields.length; i++) {
          if (fields[i]) fields[i].required = !feedbackVal;
        }
        if (!feedbackVal || !feedbackOnly) {
          // Something besides feedback was typed: check it like a normal message,
          // except that a feedback note makes the other fields optional.
          if (!form.checkValidity()) {
            form.reportValidity();
            return;
          }
        }
        if (!feedbackVal && !messageVal) return;

        // Build the email subject line dynamically
        var subject;
        if (feedbackOnly) {
          subject = 'Website feedback — Portfolio Contact Form';
        } else {
          subject = 'New message from ' + (nameVal || 'a visitor') + (serviceVal ? ' — ' + serviceVal : '') +
            (feedbackVal ? ' — with website feedback' : '') + ' — Portfolio Contact Form';
        }
        document.getElementById('emailSubject').value = subject;

        // UI: loading state
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Sending…</span>';
        successMsg.style.display = 'none';
        errorMsg.style.display   = 'none';

        // Collect form data and prepend user's subject into the message body
        var formData  = new FormData(form);
        var body = [];
        if (subjectVal) body.push('Subject: ' + subjectVal);
        if (messageVal) body.push(messageVal);
        if (feedbackVal) body.push('Website feedback:\n' + feedbackVal);
        formData.set('message', body.join('\n\n'));
        formData.delete('website_feedback');
        if (!emailVal) formData.delete('email');
        if (!nameVal) formData.set('name', 'Anonymous (website feedback)');

        try {
          var response = await fetch('https://api.web3forms.com/submit', {
            method : 'POST',
            body   : formData
          });
          var data = await response.json();

          if (data.success) {
            successMsg.style.display = 'flex';
            form.reset();
          } else {
            errorMsg.style.display = 'flex';
          }
        } catch (err) {
          errorMsg.style.display = 'flex';
        }

        // UI: restore button
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> <span>Send Message</span>';
      });
    })();
