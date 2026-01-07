// Elements (may be null if markup is not present on the page)
const sendBtn = document.getElementById('send-btn');
const messageInput = document.getElementById('message');
const commentsDiv = document.getElementById('comments');
const signupModal = document.getElementById('signup-modal');
const signupBtn = document.getElementById('signup-btn');
const closeSignup = document.getElementById('close-signup');

// Safe localStorage parsing
let currentUser = null;
let comments = [];
try {
  const cu = localStorage.getItem('currentUser');
  currentUser = cu ? JSON.parse(cu) : null;
} catch (e) {
  console.warn('Could not parse currentUser from localStorage', e);
  currentUser = null;
}
try {
  const cs = localStorage.getItem('comments');
  comments = cs ? JSON.parse(cs) : [];
} catch (e) {
  console.warn('Could not parse comments from localStorage', e);
  comments = [];
}

// Open signup modal if no user
function requireLogin() {
  if (!currentUser) {
    if (signupModal) signupModal.style.display = 'block';
    return false;
  }
  return true;
}

// Render comments
function renderComments() {
  if (!commentsDiv) return;
  commentsDiv.innerHTML = '';

  // Render newest comments first (so most recent at the top)
  for (let i = comments.length - 1; i >= 0; i--) {
    const c = comments[i];
    const index = i; // keep the actual array index for buttons
    const commentEl = document.createElement('div');
    commentEl.classList.add('comment');

    const isOwner = currentUser && currentUser.email === c.email;
    const actions = [];
    if (isOwner) {
      actions.push(`<button class="edit-btn" data-index="${index}">Edit</button>`);
      actions.push(`<button class="delete-btn" data-index="${index}">Delete</button>`);
    }
    actions.push(`<button class="reply-btn" data-index="${index}">Reply</button>`);

    commentEl.innerHTML = `
      <img src="${c.profilePic || ''}" alt="Profile" class="comment-avatar">
      <div class="comment-content">
        <strong>${c.firstName || ''} ${c.lastName || ''}</strong>
        <p>${c.text || ''}</p>
        <div class="comment-actions">${actions.join(' ')}</div>
        <div class="reply-section" id="reply-${index}"></div>
      </div>
    `;

    commentsDiv.appendChild(commentEl);

    // Attach listeners for buttons
    const editBtn = commentEl.querySelector('.edit-btn');
    const deleteBtn = commentEl.querySelector('.delete-btn');
    const replyBtn = commentEl.querySelector('.reply-btn');
    if (editBtn) editBtn.addEventListener('click', () => editComment(index));
    if (deleteBtn) deleteBtn.addEventListener('click', () => deleteComment(index));
    if (replyBtn) replyBtn.addEventListener('click', () => replyComment(index));

    // Render replies (if any)
    if (Array.isArray(c.replies) && c.replies.length > 0) {
      const replyDiv = commentEl.querySelector(`#reply-${index}`);
      if (replyDiv) {
        c.replies.forEach((r) => {
          const rEl = document.createElement('div');
          rEl.classList.add('comment', 'reply');
          rEl.innerHTML = `
            <img src="${r.profilePic || ''}" alt="Profile" class="comment-avatar">
            <div class="comment-content">
              <strong>${r.firstName || ''} ${r.lastName || ''}</strong>
              <p>${r.text || ''}</p>
            </div>
          `;
          replyDiv.appendChild(rEl);
        });
      }
    }
  }
}

// Profile pic preview for signup (if elements exist)
const profilePicInput = document.getElementById('profilePic');
const profilePicPreview = document.getElementById('profilePicPreview');
if (profilePicInput && profilePicPreview) {
  profilePicInput.addEventListener('change', function () {
    const file = this.files && this.files[0];
    if (!file) {
      profilePicPreview.style.display = 'none';
      profilePicPreview.src = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = function (e) {
      profilePicPreview.src = e.target.result;
      profilePicPreview.style.display = 'block';
    };
    reader.readAsDataURL(file);
  });
}

// Send comment
if (sendBtn && messageInput) {
  sendBtn.addEventListener('click', () => {
    if (!requireLogin()) return;

    const text = messageInput.value.trim();
    if (!text) return;

    const newComment = {
      firstName: currentUser.firstName || '',
      lastName: currentUser.lastName || '',
      email: currentUser.email || '',
      profilePic: currentUser.profilePic || '',
      text: text,
      replies: []
    };

    comments.push(newComment);
    try {
      localStorage.setItem('comments', JSON.stringify(comments));
    } catch (e) {
      console.warn('Failed to save comments', e);
    }
    messageInput.value = '';
    renderComments();
  });
}

// Sign up user
if (signupBtn) {
  signupBtn.addEventListener('click', () => {
    const firstNameEl = document.getElementById('firstName');
    const lastNameEl = document.getElementById('lastName');
    const emailEl = document.getElementById('email');
    const profilePicEl = document.getElementById('profilePic');
    const firstName = firstNameEl ? firstNameEl.value.trim() : '';
    const lastName = lastNameEl ? lastNameEl.value.trim() : '';
    const email = emailEl ? emailEl.value.trim() : '';
    const profileFile = profilePicEl && profilePicEl.files && profilePicEl.files[0] ? profilePicEl.files[0] : null;

    if (!firstName || !lastName || !email || !profileFile) return alert('All fields required and please select a profile picture');

    // Read image file as data URL and save user
    const reader = new FileReader();
    reader.onload = function (e) {
      const profilePicDataUrl = e.target.result;
      currentUser = { firstName, lastName, email, profilePic: profilePicDataUrl };
      try {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
      } catch (e) {
        console.warn('Failed to save currentUser', e);
      }
      if (signupModal) signupModal.style.display = 'none';
      renderComments();
    };
    reader.readAsDataURL(profileFile);
  });
}

// Close modal
if (closeSignup) {
  closeSignup.addEventListener('click', () => {
    if (signupModal) signupModal.style.display = 'none';
  });
}

// Edit comment
function editComment(index) {
  if (!comments[index]) return;
  const newText = prompt('Edit your comment:', comments[index].text || '');
  if (newText !== null) {
    comments[index].text = newText;
    try { localStorage.setItem('comments', JSON.stringify(comments)); } catch (e) { console.warn(e); }
    renderComments();
  }
}

// Delete comment
function deleteComment(index) {
  if (!comments[index]) return;
  if (confirm('Are you sure you want to delete this comment?')) {
    comments.splice(index, 1);
    try { localStorage.setItem('comments', JSON.stringify(comments)); } catch (e) { console.warn(e); }
    renderComments();
  }
}

// Reply to comment
function replyComment(index) {
  if (!requireLogin()) return;
  if (!comments[index]) return;
  const replyText = prompt('Write your reply:');
  if (replyText) {
    const reply = {
      firstName: currentUser.firstName || '',
      lastName: currentUser.lastName || '',
      email: currentUser.email || '',
      profilePic: currentUser.profilePic || '',
      text: replyText
    };

    if (!Array.isArray(comments[index].replies)) comments[index].replies = [];
    comments[index].replies.push(reply);
    try { localStorage.setItem('comments', JSON.stringify(comments)); } catch (e) { console.warn(e); }
    renderComments();
  }
}

// Initial render
renderComments();

//-------------------DROP-DOWN MENU--------------
function openMenu() {
    document.getElementById("menu").style.display = "block";
}
function closeMenu() {
    document.getElementById("menu").style.display = "none";
}