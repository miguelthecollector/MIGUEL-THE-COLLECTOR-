/* add-item.js — browser JavaScript for the Add Item form */

(function () {
  'use strict';

  var form = document.getElementById('addItemForm');
  var submitBtn = document.getElementById('submitBtn');
  var feedback = document.getElementById('formFeedback');
  var progressBar = document.getElementById('progressBar');
  var uploadArea = document.getElementById('uploadArea');
  var imageInput = document.getElementById('itemImage');
  var uploadPreview = document.getElementById('uploadPreview');
  var previewImg = document.getElementById('previewImg');
  var previewName = document.getElementById('previewName');
  var titleInput = document.getElementById('itemTitle');
  var descInput = document.getElementById('itemDescription');
  var titleCount = document.getElementById('titleCount');
  var descCount = document.getElementById('descCount');

  // ── Character counters ──────────────────────────────────────────────────────
  titleInput.addEventListener('input', function () {
    titleCount.textContent = titleInput.value.length;
  });

  descInput.addEventListener('input', function () {
    descCount.textContent = descInput.value.length;
  });

  // ── Image preview ───────────────────────────────────────────────────────────
  imageInput.addEventListener('change', function () {
    var file = imageInput.files[0];
    if (file) showPreview(file);
  });

  uploadArea.addEventListener('dragover', function (e) {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
  });

  uploadArea.addEventListener('dragleave', function () {
    uploadArea.classList.remove('drag-over');
  });

  uploadArea.addEventListener('drop', function (e) {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    var file = e.dataTransfer.files[0];
    if (file) {
      var dt = new DataTransfer();
      dt.items.add(file);
      imageInput.files = dt.files;
      showPreview(file);
    }
  });

  function showPreview(file) {
    var allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowed.includes(file.type)) {
      showFeedback('error', 'Invalid file type. Please choose a JPEG, PNG, GIF, or WebP image.');
      imageInput.value = '';
      uploadPreview.style.display = 'none';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showFeedback('error', 'Image is too large. Maximum size is 10 MB.');
      imageInput.value = '';
      uploadPreview.style.display = 'none';
      return;
    }
    var reader = new FileReader();
    reader.onload = function (e) {
      previewImg.src = e.target.result;
      previewName.textContent = file.name + ' (' + (file.size / 1024).toFixed(1) + ' KB)';
      uploadPreview.style.display = 'block';
    };
    reader.readAsDataURL(file);
    hideFeedback();
  }

  // ── Form submission ─────────────────────────────────────────────────────────
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    hideFeedback();

    var title = titleInput.value.trim();
    var category = document.getElementById('itemCategory').value;
    var price = document.getElementById('itemPrice').value;
    var description = descInput.value.trim();
    var imageFile = imageInput.files[0];

    // Client-side validation
    if (!title) {
      return showFeedback('error', 'Please enter an item title.');
    }
    if (!category) {
      return showFeedback('error', 'Please select a category.');
    }
    if (price === '' || isNaN(Number(price)) || Number(price) < 0) {
      return showFeedback('error', 'Please enter a valid price (0 or greater).');
    }

    setLoading(true);
    setProgress(10);

    var imageUrl = null;
    var imagePath = null;

    // Step 1: Upload image (if provided)
    if (imageFile) {
      var formData = new FormData();
      formData.append('image', imageFile);

      try {
        var uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        var uploadData = await uploadRes.json();

        if (!uploadRes.ok) {
          setLoading(false);
          setProgress(0);
          return showFeedback('error', 'Image upload failed: ' + (uploadData.error || 'Unknown error.'));
        }

        imageUrl = uploadData.url;
        imagePath = uploadData.path;
        setProgress(60);
      } catch (err) {
        setLoading(false);
        setProgress(0);
        return showFeedback('error', 'Network error during image upload. Please try again.');
      }
    } else {
      setProgress(60);
    }

    // Step 2: Save item
    try {
      var itemRes = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title,
          description: description,
          price: Number(price),
          category: category,
          imageUrl: imageUrl,
          imagePath: imagePath,
        }),
      });
      var itemData = await itemRes.json();

      setProgress(100);

      if (!itemRes.ok) {
        setLoading(false);
        return showFeedback('error', 'Failed to save item: ' + (itemData.error || 'Unknown error.'));
      }

      var successText = '\u2713 Item "' + title + '" added successfully!';
      if (itemData.warning) {
        successText += ' Note: ' + itemData.warning;
      }

      showFeedback('success', successText);

      // Append image link programmatically to avoid XSS via innerHTML
      if (imageUrl) {
        var link = document.createElement('a');
        link.href = imageUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'View uploaded image';
        link.style.marginLeft = '6px';
        feedback.appendChild(document.createTextNode(' \u2014 '));
        feedback.appendChild(link);
      }
      form.reset();
      titleCount.textContent = '0';
      descCount.textContent = '0';
      uploadPreview.style.display = 'none';
      previewImg.src = '';

    } catch (err) {
      showFeedback('error', 'Network error while saving item. Please try again.');
    } finally {
      setLoading(false);
      setTimeout(function () { setProgress(0); }, 1500);
    }
  });

  // ── Helpers ─────────────────────────────────────────────────────────────────
  function showFeedback(type, message) {
    feedback.className = 'form-feedback ' + type;
    feedback.textContent = message;
    feedback.style.display = 'block';
    feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function hideFeedback() {
    feedback.style.display = 'none';
    feedback.textContent = '';
  }

  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.textContent = isLoading ? 'UPLOADING…' : 'UPLOAD & ADD ITEM';
  }

  function setProgress(pct) {
    if (pct === 0) {
      progressBar.style.display = 'none';
      progressBar.style.width = '0';
    } else {
      progressBar.style.display = 'block';
      progressBar.style.width = pct + '%';
    }
  }
})();
