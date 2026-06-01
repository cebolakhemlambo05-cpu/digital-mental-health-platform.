const PROFILE_PIC_MAX_FILE_SIZE = 5 * 1024 * 1024;
const PROFILE_PIC_MAX_DIMENSION = 512;
const PROFILE_PIC_QUALITY = 0.82;

function getBackendUrl() {
  const configured = window.DSW_BACKEND_URL?.trim();
  if (configured) return configured.replace(/\/$/, '');

  const origin = window.location.origin;
  if (origin.includes(':3001')) return origin;
  if (origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')) {
    return 'http://localhost:3001';
  }
  return origin;
}

function profilePicKeys(userId, email) {
  return [
    userId ? `profile_pic_${userId}` : null,
    email ? `profile_pic_email_${email}` : null,
  ].filter(Boolean);
}

function readStoredProfilePicture(userId, email) {
  for (const key of profilePicKeys(userId, email)) {
    const value = localStorage.getItem(key);
    if (value) return value;
  }
  return null;
}

function cacheProfilePicture(user, profilePic) {
  if (!profilePic) return;
  for (const key of profilePicKeys(user?.id, user?.email)) {
    localStorage.setItem(key, profilePic);
  }
  try {
    const savedUser = JSON.parse(localStorage.getItem('ms_user') || 'null');
    if (savedUser && (!user?.id || savedUser.id === user.id)) {
      savedUser.profilePic = profilePic;
      localStorage.setItem('ms_user', JSON.stringify(savedUser));
    }
  } catch {
    localStorage.removeItem('ms_user');
  }
}

export function getProfilePicture(user) {
  return user?.profilePic || readStoredProfilePicture(user?.id, user?.email);
}

export function applyProfilePicture(profilePic) {
  if (!profilePic) return;
  const pairs = [
    ['profilePicImg', 'profilePicInitial'],
    ['navProfileAvatar', 'navProfileInitial'],
    ['mobileNavAvatar', 'mobileNavInitial'],
  ];

  pairs.forEach(([imgId, initialId]) => {
    const img = document.getElementById(imgId);
    const initial = document.getElementById(initialId);
    if (!img || !initial) return;
    img.src = profilePic;
    img.style.display = 'block';
    initial.style.display = 'none';
  });
}

export function restoreProfilePicture(user) {
  const profilePic = getProfilePicture(user);
  if (!profilePic) return null;
  cacheProfilePicture(user, profilePic);
  applyProfilePicture(profilePic);
  return profilePic;
}

export async function fetchProfilePicture(user) {
  if (!user?.id) return null;
  const params = user.email ? `?email=${encodeURIComponent(user.email)}` : '';
  const response = await fetch(`${getBackendUrl()}/api/users/${encodeURIComponent(user.id)}/profile-picture${params}`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error || 'Could not load profile picture');
  if (data.profilePic) {
    cacheProfilePicture(user, data.profilePic);
    applyProfilePicture(data.profilePic);
  }
  return data.profilePic || null;
}

function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('Could not load the selected image.'));
      image.onload = () => {
        const scale = Math.min(1, PROFILE_PIC_MAX_DIMENSION / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', PROFILE_PIC_QUALITY));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function handleProfilePicUpload(event, user, onPersisted) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('Please choose an image file (JPG, PNG, GIF, WebP).');
    return;
  }
  if (file.size > PROFILE_PIC_MAX_FILE_SIZE) {
    alert('Image must be smaller than 5 MB.');
    return;
  }

  try {
    const profilePic = await resizeImage(file);
    applyProfilePicture(profilePic);
    cacheProfilePicture(user, profilePic);

    const response = await fetch(`${getBackendUrl()}/api/users/${encodeURIComponent(user.id)}/profile-picture`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user.email, profilePic }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data?.error || 'Could not save profile picture');

    const updatedUser = data.user || { ...user, profilePic };
    cacheProfilePicture(updatedUser, updatedUser.profilePic || profilePic);
    onPersisted?.(updatedUser);
  } catch (error) {
    console.error('Profile picture upload failed:', error);
    alert(error.message || 'Could not save profile picture. Please try a smaller image.');
    restoreProfilePicture(user);
  } finally {
    event.target.value = '';
  }
}
