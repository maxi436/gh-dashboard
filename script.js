const userDataSave = {};
const repoDataSave = {};
const activityDataSave = {};

async function fetchUserData(username) {
    const base = "https://" + "api." + "github.com" + "/users/";
    const response = await fetch(base + encodeURIComponent(username));
    if (!response.ok) {
        if (response.status === 404) throw new Error("User not found!");
        if (response.status === 403) throw new Error("GitHub API rate limit exceeded. Please try again later.");
        throw new Error("Error fetching user (" + response.status + ")");
    }
    return response.json();
}

async function fetchUserRepos(username) {
    const base = "https://" + "api." + "github.com" + "/users/";
    const response = await fetch(base + encodeURIComponent(username) + "/repos?per_page=100");
    if (!response.ok) {
        throw new Error("Error fetching repositories (" + response.status + ")");
    }
    return response.json();
}

async function fetchUserActivity(username) {
    const base = "https://" + "github-contributions-api.jogruber.de" + "/v4/";
    const response = await fetch(base + encodeURIComponent(username) + "?y=last");
    if (!response.ok) {
        return null;
    }
    return response.json();
}

function formatBlogUrl(url) {
    if (!url) return null;
    const trimmed = url.trim();
    if (!trimmed) return null;
    return /^https?:\/\//i.test(trimmed) ? trimmed : "https://" + trimmed;
}

function createStatPill(value, label) {
    const pill = document.createElement("span");
    pill.className = "stat-pill";

    const strong = document.createElement("strong");
    strong.textContent = String(value);

    pill.appendChild(strong);
    pill.appendChild(document.createTextNode(" " + label));
    return pill;
}

function getTopLanguages(repoData, limit = 3) {
    if (!Array.isArray(repoData)) return [];

    const counts = {};
    repoData.forEach((repo) => {
        if (repo.language) {
            counts[repo.language] = (counts[repo.language] || 0) + 1;
        }
    });

    return Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit);
}

function createActivityGraph(activityData) {
    const wrapper = document.createElement("div");
    wrapper.className = "activity-wrapper";

    if (!activityData || !activityData.contributions || activityData.contributions.length === 0) {
        const fallback = document.createElement("p");
        fallback.className = "muted";
        fallback.textContent = "Activity data currently unavailable.";
        wrapper.appendChild(fallback);
        return wrapper;
    }

    const recentDays = activityData.contributions.slice(-182);
    const totalRecent = recentDays.reduce((sum, day) => sum + day.count, 0);

    const header = document.createElement("div");
    header.className = "activity-header";

    const label = document.createElement("span");
    label.textContent = totalRecent + " contributions in the last 6 months";
    header.appendChild(label);

    const legend = document.createElement("div");
    legend.className = "activity-legend";
    legend.appendChild(document.createTextNode("Less "));

    for (let lvl = 0; lvl <= 4; lvl++) {
        const sample = document.createElement("span");
        sample.className = "activity-cell";
        sample.setAttribute("data-level", String(lvl));
        legend.appendChild(sample);
    }

    legend.appendChild(document.createTextNode(" More"));
    header.appendChild(legend);
    wrapper.appendChild(header);

    const grid = document.createElement("div");
    grid.className = "activity-grid";

    recentDays.forEach((day) => {
        const cell = document.createElement("div");
        cell.className = "activity-cell";
        cell.setAttribute("data-level", String(day.level || 0));
        cell.title = day.date + ": " + day.count + (day.count === 1 ? " contribution" : " contributions");
        grid.appendChild(cell);
    });

    wrapper.appendChild(grid);
    return wrapper;
}

function renderProfile(HTMLhead, userData, repoData, activityData) {
    HTMLhead.innerHTML = "";

    const headLeft = document.createElement("div");
    headLeft.id = "head-left";

    const avatar = document.createElement("img");
    avatar.src = userData.avatar_url;
    avatar.alt = userData.login + " profile photo";
    headLeft.appendChild(avatar);

    const headRight = document.createElement("div");
    headRight.id = "head-right";

    const topRow = document.createElement("div");
    topRow.className = "profile-top";

    const nameGroup = document.createElement("div");
    nameGroup.className = "profile-names";

    const title = document.createElement("h1");
    title.textContent = userData.name || userData.login;
    nameGroup.appendChild(title);

    if (userData.name) {
        const loginSpan = document.createElement("span");
        loginSpan.className = "username";
        loginSpan.textContent = "@" + userData.login;
        nameGroup.appendChild(loginSpan);
    }

    topRow.appendChild(nameGroup);

    const profileBtn = document.createElement("a");
    profileBtn.className = "profile-link-btn";
    profileBtn.href = userData.html_url;
    profileBtn.target = "_blank";
    profileBtn.rel = "noopener noreferrer";
    profileBtn.textContent = "GitHub";
    topRow.appendChild(profileBtn);

    headRight.appendChild(topRow);

    if (userData.bio) {
        const bioP = document.createElement("p");
        bioP.className = "profile-bio";
        bioP.textContent = userData.bio;
        headRight.appendChild(bioP);
    }

    const statsRow = document.createElement("div");
    statsRow.className = "profile-stats";

    const totalStars = Array.isArray(repoData)
        ? repoData.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0)
        : 0;

    statsRow.appendChild(createStatPill(userData.public_repos, "Repos"));
    statsRow.appendChild(createStatPill(totalStars, "Stars"));
    statsRow.appendChild(createStatPill(userData.followers, "Followers"));
    statsRow.appendChild(createStatPill(userData.following, "Following"));
    headRight.appendChild(statsRow);

    const topLanguages = getTopLanguages(repoData, 3);
    if (topLanguages.length > 0) {
        const langRow = document.createElement("div");
        langRow.className = "profile-languages";

        const langLabel = document.createElement("span");
        langLabel.className = "languages-label";
        langLabel.textContent = "Top Sprachen:";
        langRow.appendChild(langLabel);

        topLanguages.forEach(([lang, count]) => {
            langRow.appendChild(createStatPill(count, lang));
        });

        headRight.appendChild(langRow);
    }

    const hasCompany = userData.company && userData.company !== userData.login;
    const hasLocation = Boolean(userData.location);
    const blogUrl = formatBlogUrl(userData.blog);

    if (hasCompany || hasLocation || blogUrl) {
        const detailsRow = document.createElement("div");
        detailsRow.className = "profile-details";

        if (hasCompany) {
            const compSpan = document.createElement("span");
            compSpan.textContent = "Company: " + userData.company;
            detailsRow.appendChild(compSpan);
        }

        if (hasLocation) {
            const locSpan = document.createElement("span");
            locSpan.textContent = "Location: " + userData.location;
            detailsRow.appendChild(locSpan);
        }

        if (blogUrl) {
            const blogLink = document.createElement("a");
            blogLink.href = blogUrl;
            blogLink.target = "_blank";
            blogLink.rel = "noopener noreferrer";
            blogLink.textContent = userData.blog.trim();
            detailsRow.appendChild(blogLink);
        }

        headRight.appendChild(detailsRow);
    }

    const activityGraph = createActivityGraph(activityData);
    HTMLhead.append(headLeft, headRight, activityGraph);
}

function renderRepos(HTMLrepos, repoData, sortBy) {
    HTMLrepos.innerHTML = "";

    if (!repoData || repoData.length === 0) {
        HTMLrepos.textContent = "This user does not have any public repositories!";
        return;
    }

    const sortedRepos = [...repoData];

    if (sortBy === "Stars") {
        sortedRepos.sort((a, b) => b.stargazers_count - a.stargazers_count);
    } else if (sortBy === "Updated") {
        sortedRepos.sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
    } else if (sortBy === "Name") {
        sortedRepos.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "ID") {
        sortedRepos.sort((a, b) => a.id - b.id);
    } else {
        HTMLrepos.textContent = "Invalid sorting!";
        return;
    }

    const fragment = document.createDocumentFragment();

    sortedRepos.forEach((repo) => {
        const card = document.createElement("a");
        card.href = repo.html_url;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
        card.className = "repo-card";

        const topDiv = document.createElement("div");
        topDiv.className = "repo-top";

        const headerDiv = document.createElement("div");
        headerDiv.className = "repo-header";

        const nameEl = document.createElement("h2");
        nameEl.className = "repo-name";
        nameEl.textContent = repo.name;
        headerDiv.appendChild(nameEl);

        if (repo.pushed_at) {
            const yearSpan = document.createElement("span");
            yearSpan.className = "repo-year";
            yearSpan.textContent = new Date(repo.pushed_at).getFullYear();
            headerDiv.appendChild(yearSpan);
        }

        topDiv.appendChild(headerDiv);

        const descEl = document.createElement("p");
        if (repo.description) {
            descEl.className = "repo-desc";
            descEl.textContent = repo.description;
        } else {
            descEl.className = "repo-desc empty";
            descEl.textContent = "Keine Beschreibung vorhanden.";
        }
        topDiv.appendChild(descEl);
        card.appendChild(topDiv);
        const bottomDiv = document.createElement("div");
        bottomDiv.className = "repo-bottom";
        if (repo.language) {
            const langSpan = document.createElement("span");
            langSpan.className = "repo-lang";
            const dot = document.createElement("span");
            dot.className = "lang-dot";
            langSpan.appendChild(dot);
            langSpan.appendChild(document.createTextNode(repo.language));
            bottomDiv.appendChild(langSpan);
        }
        const countsDiv = document.createElement("div");
        countsDiv.className = "repo-counts";
        if (repo.forks_count > 0) {
            const forksSpan = document.createElement("span");
            forksSpan.textContent = "Forks: " + repo.forks_count;
            countsDiv.appendChild(forksSpan);
        }
        const starsSpan = document.createElement("span");
            starsSpan.className = "repo-stars";
            starsSpan.textContent = repo.stargazers_count + " stars";
            countsDiv.appendChild(starsSpan);
            bottomDiv.appendChild(countsDiv);
            card.appendChild(bottomDiv);
            fragment.appendChild(card);
        });
        HTMLrepos.appendChild(fragment);
        }
        window.load = async function load() {
            const HTMLhead = document.getElementById("head");
            const HTMLrepos = document.getElementById("repos");
            const usernameInput = document.getElementById("username");
            const sortSelect = document.getElementById("sort");
            if (!HTMLhead || !HTMLrepos || !usernameInput || !sortSelect) {
            return;
        }
        const username = usernameInput.value.trim();
        const sortBy = sortSelect.value;
        if (!username) {
            HTMLhead.textContent = "Please enter a username.";
            HTMLrepos.innerHTML = "";
            return;
        }
        const cacheKey = username.toLowerCase();
        try {
            let userData = userDataSave[cacheKey];
            let repoData = repoDataSave[cacheKey];
            let activityData = activityDataSave[cacheKey];
            if (!userData || !repoData) {
            HTMLhead.textContent = "Fetching profile...";
            HTMLrepos.textContent = "Fetching repositories...";
            const [fetchedUser, fetchedRepos, fetchedActivity] = await Promise.all([
            fetchUserData(username),
            fetchUserRepos(username),
            fetchUserActivity(username).catch(() => null)
        ]);
        userData = fetchedUser;
        repoData = fetchedRepos;
        activityData = fetchedActivity;
        userDataSave[cacheKey] = userData;
        repoDataSave[cacheKey] = repoData;
        activityDataSave[cacheKey] = activityData;
        }
        renderProfile(HTMLhead, userData, repoData, activityData);
        renderRepos(HTMLrepos, repoData, sortBy);
        } catch (error) {
            HTMLhead.textContent = error.message;
            HTMLrepos.innerHTML = "";
        }
        };
        if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", window.load);
} else {
    window.load();
}