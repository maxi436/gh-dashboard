window.load = async function load() {
    async function getUser(username) {
        const response = await fetch(`https://api.github.com/users/${username}`);

        if (!response.ok) {
            throw new Error("Benutzer nicht gefunden");
        }

        const data = await response.json();
        return data;
    }

    const usernameInput = document.getElementById("username");
    const username = usernameInput?.value.trim();
    if (!username) {
        alert("Bitte einen GitHub-Benutzernamen eingeben.");
        return;
    }

    const userData = await getUser(username);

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
            if (!response.ok) throw new Error("An error occured while loading the repositories.");
            const repos = await response.json();
            const topRepos = repos
                .sort((a, b) => b.stargazers_count - a.stargazers_count)
                .slice(0, 6);
            renderRepos(topRepos);
        } catch (err) {
            console.error(err);
            const reposEl = document.getElementById("repos");
            if (reposEl) reposEl.textContent = "An error occured while loading the repositories.";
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
            meta.innerHTML = `<span class="material-symbols-outlined">star</span> ${r.stargazers_count} | ${r.language ?? "-"}`;

            card.appendChild(name);
            if (r.description) card.appendChild(desc);
            card.appendChild(meta);

            reposEl.appendChild(card);
        });
    }

    getRepos(userData.login);
}

load();
document.getElementById("username").value="";