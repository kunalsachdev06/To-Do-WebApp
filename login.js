const form = document.getElementById('loginForm'), status = document.getElementById('status'), mode = document.getElementById('mode'), submit = document.getElementById('submit');
let creating = false;
try { if (Profiles.active()) location.replace('./main.html'); } catch { status.textContent='Browser storage is unavailable. Enable it to use this app.'; }
mode.addEventListener('click', () => {
  creating = !creating;
  document.getElementById('formHeading').textContent=creating?'Create your profile.':'Welcome back.';
  document.getElementById('formDescription').textContent=creating?'Choose a name and local passphrase.':'Open an existing local profile.';
  document.getElementById('passwordField').autocomplete=creating?'new-password':'current-password';
  submit.textContent=creating?'Create workspace':'Open workspace';
  mode.textContent=creating?'Already have a profile? Open it':'New here? Create a local profile';
  status.textContent='';
});
form.addEventListener('reset',()=>{status.textContent='';});
form.addEventListener('submit',async event=>{
  event.preventDefault(); status.textContent='';
  const name=form.elements.username.value.trim(), password=form.elements.password.value;
  if(name.length<3 || password.length<8){status.textContent='Use at least 3 username characters and 8 passphrase characters.';return;}
  submit.disabled=true;mode.disabled=true;
  try {
    if(creating) await Profiles.create(name,password); else await Profiles.verify(name,password);
    Profiles.login(name,form.elements.rememberme.checked);
    form.elements.password.value='';location.replace('./main.html');
  } catch(err) {status.textContent=err.message || 'Could not open the local profile.';}
  finally {submit.disabled=false;mode.disabled=false;}
});
