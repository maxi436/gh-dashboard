const HTMLhead = document.getElementById("head");
const HTMLrepos = document.getElementById("repos");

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

window.load = async function load(){
    const username = document.getElementById("username").value;
    
    HTMLhead.textContent = "User not found!";
    HTMLrepos.textContent = "";

    const userData = await data(username);
    HTMLhead.innerHTML = 
        `<div id='head-left'>
            <img src='${userData.avatar_url}'></img>
        </div>
        <div id='head-right'>
            <h1>${userData.name ? userData.name : userData.login}</h1>
            ${userData.name ? ` <p class="username">${userData.login}</p>` : ""}
            <a target='_blank' href='${userData.blog}'>${userData.blog}</a>
            ${userData.bio ? `<p>${userData.bio}</p>` : ""}
            ${userData.location ? `<p>${userData.location}</p>` : ""}
        </div>`
    ;

    HTMLrepos.textContent = "...";
    const repoData = await repos(username);
    HTMLrepos.innerHTML = "";
    repoData.sort((a,b) => b.stargazers_count - a.stargazers_count);
    if (repoData.length<=10){
        repoData.forEach(repo => {
            HTMLrepos.innerHTML+=
                `<a target='_blank' href='${repo.html_url}' class='repo-card'>
                    <h2 class='repo-name'>${repo.name}</h2>
                    ${repo.description ? `<p class='repo-desc'>${repo.description}</p>` : ""}
                    <p class='repo-meta'><span class="material-symbols-outlined">star</span>${repo.stargazers_count} | ${repo.language}</p>
                </a>`
            ;
        });
    }else{
        for (let x=0; x<10; x++){
            const repo=repoData[x];
            HTMLrepos.innerHTML+=
                `<a target='_blank' href='${repo.html_url}' class='repo-card'>
                    <h2 class='repo-name'>${repo.name}</h2>
                    ${repo.description ? `<p class='repo-desc'>${repo.description}</p>` : ""}
                    <p class='repo-meta'><span class="material-symbols-outlined">star</span>${repo.stargazers_count} | ${repo.language}</p>
                </a>`
            ;
        } 
    }
}
load();