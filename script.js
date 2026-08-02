async function getUser(username) {
    const response = await fetch(`https://api.github.com/users/${username}`);

    if (!response.ok) {
        throw new Error("Benutzer nicht gefunden");
    }

    const data = await response.json();
    return data;
}

let userData = {
    "login": "maxi436",
    "id": 290376103,
    "node_id": "U_kgDOEU7Jpw",
    "avatar_url": "https://avatars.githubusercontent.com/u/290376103?v=4",
    "gravatar_id": "",
    "url": "https://api.github.com/users/maxi436",
    "html_url": "https://github.com/maxi436",
    "followers_url": "https://api.github.com/users/maxi436/followers",
    "following_url": "https://api.github.com/users/maxi436/following{/other_user}",
    "gists_url": "https://api.github.com/users/maxi436/gists{/gist_id}",
    "starred_url": "https://api.github.com/users/maxi436/starred{/owner}{/repo}",
    "subscriptions_url": "https://api.github.com/users/maxi436/subscriptions",
    "organizations_url": "https://api.github.com/users/maxi436/orgs",
    "repos_url": "https://api.github.com/users/maxi436/repos",
    "events_url": "https://api.github.com/users/maxi436/events{/privacy}",
    "received_events_url": "https://api.github.com/users/maxi436/received_events",
    "type": "User",
    "user_view_type": "public",
    "site_admin": false,
    "name": "Maxi",
    "company": null,
    "blog": "https://maxi436.github.io",
    "location": "Germany",
    "email": null,
    "hireable": null,
    "bio": null,
    "twitter_username": null,
    "public_repos": 3,
    "public_gists": 0,
    "followers": 1,
    "following": 1,
    "created_at": "2026-06-03T12:43:43Z",
    "updated_at": "2026-07-30T09:48:43Z"
}
/*userData=await getUser("google");*/

const headerConfig = {
    left: {
        avatar_url: ["img", "src"]
    },
    right: {
        login: "h1",
        company: "p",
        location: "p",
        email: "p",
        bio: "p",
        blog: ["a", "href", "target=\"_blank\""]
    }
};

function createHeaderElement(key, config) {
    if (typeof config === "string") {
        const el = document.createElement(config);
        el.id = key;
        el.textContent = userData[key] ?? "";
        return el;
    }

    const [tag, attrName, ...extraAttrs] = config;
    const el = document.createElement(tag);
    el.id = key;
    if (attrName) {
        el.setAttribute(attrName, userData[key] ?? "");
    }
    if (tag !== "img") {
        el.textContent = userData[key] ?? "";
    }
    extraAttrs.forEach(attr => {
        const [name, value] = attr.split("=");
        el.setAttribute(name, value.replace(/^"|"$/g, ""));
    });
    return el;
}

function renderHeader() {
    const headerEl = document.getElementById("header");
    if (!headerEl) return;

    headerEl.innerHTML = "";
    const left = document.createElement("div");
    left.id = "header-left";
    const right = document.createElement("div");
    right.id = "header-right";

    Object.entries(headerConfig.left).forEach(([key, config]) => {
        left.appendChild(createHeaderElement(key, config));
    });
    Object.entries(headerConfig.right).forEach(([key, config]) => {
        right.appendChild(createHeaderElement(key, config));
    });

    headerEl.appendChild(left);
    headerEl.appendChild(right);
}

renderHeader();
async function getRepos(username) {
    try {
        const response = await fetch(`https://api.github.com/users/${username}/repos`);
        if (!response.ok) throw new Error("Fehler beim Laden der Repos");
        const repos = await response.json();
        const topRepos = repos
            .sort((a, b) => b.stargazers_count - a.stargazers_count)
            .slice(0, 6);
        renderRepos(topRepos);
    } catch (err) {
        console.error(err);
        const reposEl = document.getElementById("repos");
        if (reposEl) reposEl.textContent = "Fehler beim Laden der Repositories.";
    }
}

function renderRepos(repos) {
    const reposEl = document.getElementById("repos");
    if (!reposEl) return;
    reposEl.innerHTML = "";
    repos.forEach(r => {
        const card = document.createElement("a");
        card.className = "repo-card";
        card.href = r.html_url;
        card.target = "_blank";
        const name = document.createElement("div");
        name.className = "repo-name";
        name.textContent = r.name;

        const desc = document.createElement("div");
        desc.className = "repo-desc";
        desc.textContent = r.description ?? "";

        const meta = document.createElement("div");
        meta.className = "repo-meta";
        meta.textContent = `⭐ ${r.stargazers_count} · ${r.language ?? "-"}`;

        card.appendChild(name);
        if (r.description) card.appendChild(desc);
        card.appendChild(meta);

        reposEl.appendChild(card);
    });
}

getRepos(userData.login);