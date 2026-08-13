const HTMLhead = document.getElementById("head");
const HTMLrepos = document.getElementById("repos");

let userDataSave={};
let repoDataSave={};

async function data(username) {
    const response = await fetch(`https://api.github.com/users/${username}`);
    if (!response.ok) {
        return null;
    }
    const data = await response.json();
    return data;
}
async function repos(username) {
    const response = await fetch(`https://api.github.com/users/${username}/repos`);
    if (!response.ok) {
        return null;
    }
    const data = await response.json();
    return data;
}

window.load = async function load() {
    const username = document.getElementById("username").value;
    console.log(username);

    HTMLhead.textContent = "";
    HTMLrepos.textContent = "";

    let userData;
    if (userDataSave[username]) {
        HTMLhead.textContent="...";
        userData=userDataSave[username];
    } else {
        HTMLhead.textContent="Fetching...";
        userData = await data(username);
        if (!userData){
            HTMLhead.textContent="User not found!";
            return null;
        }
        userDataSave[username] = userData;
        console.log(userData);
    }
    HTMLhead.innerHTML = 
        `<div id='head-left'>
            <img src='${userData.avatar_url}' alt='profile photo'></img>
        </div>
        <div id='head-right'>
            <h1>${userData.name ? userData.name : userData.login}</h1>
            ${userData.name ? ` <p class="username">${userData.login}</p>` : ""}
            ${userData.company&&userData.company!=userData.login ? `<p>Company: ${userData.company}</P>` : ""}
            <p>${userData.followers} Followers | ${userData.following} Following</p>
            <a target='_blank' href='${userData.blog}'>${userData.blog}</a>
            ${userData.bio ? `<p>${userData.bio}</p>` : ""}
            ${userData.location ? `<p>${userData.location}</p>` : ""}
        </div>`
    ;

    HTMLrepos.textContent = "...";
    let repoData;
    if (repoDataSave[username]) {
        HTMLrepos.textContent="...";
        repoData = repoDataSave[username];
    } else {
        HTMLrepos.textContent="Fetching...";
        repoData = await repos(username);
        repoDataSave[username] = repoData;
        console.log(repoData);
    }
    HTMLrepos.innerHTML = "Sorting...";
    const sort=document.getElementById("sort").value;
    if (sort==="Stars"){
        repoData.sort((a,b) => b.stargazers_count - a.stargazers_count);
    } else if (sort==="ID") {
        repoData.sort((a,b) => a.id - b.id);
    } else if (sort==="Name"){
        repoData.sort((a,b) => a.name.localeCompare(b.name));
    } else {
        HTMLrepos.textContent="Invalid sorting!";
        return null;
    }
    HTMLrepos.textContent="";
    if (repoData.length===0){
        HTMLrepos.textContent = "This user does not have any public repositories!";
    }else{
        repoData.forEach(repo => {
            HTMLrepos.innerHTML +=
                `<a target='_blank' href='${repo.html_url}' class='repo-card'>
                    <h2 class='repo-name'>${repo.name}</h2>
                    ${repo.description ? `<p class='repo-desc'>${repo.description}</p>` : ""}
                    <p class='repo-meta'><span class="material-symbols-outlined">star</span>${repo.stargazers_count}
                    ${repo.language ? ` | ${repo.language}` : ""}</p>
                </a>`
            ;
        });
    }
    /*else{
        for (let x=0; x<10; x++){
            const repo = repoData[x];
            HTMLrepos.innerHTML+=
                `<a target='_blank' href='${repo.html_url}' class='repo-card'>
                    <h2 class='repo-name'>${repo.name}</h2>
                    ${repo.description ? `<p class='repo-desc'>${repo.description}</p>` : ""}
                    <p class='repo-meta'><span class="material-symbols-outlined">star</span>${repo.stargazers_count} | ${repo.language}</p>
                </a>`
            ;
        }
    }*/
}
load();