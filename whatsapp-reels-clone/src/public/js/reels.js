
(function () {
    const API = "/api/reels";

    const token = () =>
        localStorage.getItem("wa_token");

    async function api(url, options = {}) {
        const headers = {
            ...(options.headers || {})
        };

        if (token()) {
            headers.Authorization = "Bearer " + token();
        }

        const response = await fetch(url, {
            ...options,
            headers
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Request failed");
        }

        return data;
    }

    function escapeHTML(value) {
        return String(value || "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    window.loadReels = async function () {
        const container = document.getElementById("reels-feed");

        if (!container) return;

        container.innerHTML = "<p>Loading reels...</p>";

        try {
            const data = await api(API);

            if (!data.reels || !data.reels.length) {
                container.innerHTML =
                    '<div class="reels-empty">' +
                    '<h3>No Reels Yet</h3>' +
                    '<p>Be the first to share a reel!</p>' +
                    '</div>';

                return;
            }

            container.innerHTML = data.reels.map(reel => {
                const username =
                    reel.user?.username ||
                    reel.user?.fullname ||
                    reel.user?.name ||
                    "User";

                return `
                    <article class="reel-card" data-id="${escapeHTML(reel._id)}">
                        <video
                            class="reel-video"
                            src="${escapeHTML(reel.videoUrl)}"
                            controls
                            playsinline
                            preload="metadata">
                        </video>

                        <div class="reel-details">
                            <strong>@${escapeHTML(username)}</strong>
                            <p>${escapeHTML(reel.caption)}</p>

                            <button
                                class="reel-like"
                                onclick="likeReel('${escapeHTML(reel._id)}')">
                                ❤️ ${reel.likes?.length || 0}
                            </button>
                        </div>
                    </article>
                `;
            }).join("");

        } catch (error) {
            container.innerHTML =
                "<p>Unable to load reels: " +
                escapeHTML(error.message) +
                "</p>";
        }
    };

    window.publishReel = async function (event) {
        event.preventDefault();

        const form = event.currentTarget;
        const video = document.getElementById("reel-video-file");
        const caption = document.getElementById("reel-caption");
        const button = form.querySelector('[type="submit"]');

        if (!token()) {
            alert("Please login first.");
            return;
        }

        if (!video.files.length) {
            alert("Please select a video.");
            return;
        }

        const formData = new FormData();

        formData.append("video", video.files[0]);
        formData.append("caption", caption.value);

        button.disabled = true;
        button.textContent = "Publishing...";

        try {
            const data = await api(API, {
                method: "POST",
                body: formData
            });

            alert(data.message || "Reel published!");

            form.reset();

            const preview = document.getElementById("reel-preview");

            if (preview) {
                preview.innerHTML = "";
            }

            if (window.showSection) {
                window.showSection("reels");
            }

            await window.loadReels();

        } catch (error) {
            alert(error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Publish Reel";
        }
    };

    window.previewReel = function (event) {
        const file = event.target.files[0];
        const preview = document.getElementById("reel-preview");

        if (!file || !preview) return;

        if (!file.type.startsWith("video/")) {
            alert("Please select a video file.");
            event.target.value = "";
            return;
        }

        const url = URL.createObjectURL(file);

        preview.innerHTML = `
            <video
                src="${url}"
                controls
                playsinline
                style="width:100%;max-height:400px">
            </video>
        `;
    };

    window.likeReel = async function (id) {
        try {
            const data = await api(API + "/" + id + "/like", {
                method: "POST"
            });

            const card = document.querySelector(
                '.reel-card[data-id="' + CSS.escape(id) + '"]'
            );

            const button = card?.querySelector(".reel-like");

            if (button) {
                button.textContent =
                    "❤️ " + data.likes;
            }

        } catch (error) {
            alert(error.message);
        }
    };

    document.addEventListener("DOMContentLoaded", () => {
        const form = document.getElementById("reel-upload-form");

        if (form) {
            form.addEventListener("submit", window.publishReel);
        }

        const video = document.getElementById("reel-video-file");

        if (video) {
            video.addEventListener("change", window.previewReel);
        }
    });
})();
