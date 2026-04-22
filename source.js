const url = "http://localhost:3300/api/";
const albumsDiv = document.getElementById("albums");
const albumsList = document.getElementById("albumsList");
const songsDiv = document.getElementById("songs");
const getAlbumsButton = document.getElementById("getAlbumsButton");
const createAlbumButton = document.getElementById("createAlbumButton");
const updateAlbumButton = document.getElementById("updateAlbumButton");
const deleteAlbumButton = document.getElementById("deleteAlbumButton");
const getSongsButton = document.getElementById("getSongsButton");
const createSongButton = document.getElementById("createSongButton");
const updateSongButton = document.getElementById("updateSongButton");
const deleteSongButton = document.getElementById("deleteSongButton");

const placeholderImage = "https://via.placeholder.com/120x120.png?text=Album";

function formatDuration(seconds) {
    if (typeof seconds !== "number" || seconds < 0) {
        return "--:--";
    }
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, "0")}`;
}

const colorPalettes = [
    { colors: ['#0a4a7a', '#1ab8d4', '#0d2a4a', '#06c4e8'] },
    { colors: ['#5c0d8c', '#c040e8', '#3a005e', '#7b20c0'] },
    { colors: ['#a01010', '#e84010', '#6a0808', '#ff5020'] },
    { colors: ['#1e4020', '#70a060', '#0e2810', '#4a7840'] },
    { colors: ['#181858', '#5050c8', '#0c0c3a', '#3030a8'] },
    { colors: ['#b0105a', '#e840a0', '#780840', '#f060c0'] },
];

function rgbToHex(r, g, b) {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function adjustBrightness(hex, percent) {
    const num = parseInt(hex.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, Math.min(255, (num >> 16) + amt));
    const G = Math.max(0, Math.min(255, (num >> 8 & 0x00FF) + amt));
    const B = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
    return "#" + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

async function extractColorsFromImage(imageUrl) {
    return new Promise((resolve) => {
        if (!imageUrl || imageUrl.includes("placeholder")) {
            // Use a random palette for placeholder images
            const randomPalette = colorPalettes[Math.floor(Math.random() * colorPalettes.length)];
            resolve({
                colors: randomPalette.colors,
                cardBackground: randomPalette.colors[1]
            });
            return;
        }

        try {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = function() {
                try {
                    const colorThief = new ColorThief();
                    const dominantColor = colorThief.getColor(img);
                    const dominantHex = rgbToHex(dominantColor[0], dominantColor[1], dominantColor[2]);
                    
                    // Get palette of top 4 colors
                    let secondaryColor = adjustBrightness(dominantHex, 30);
                    try {
                        const palette = colorThief.getPalette(img, 4);
                        if (palette && palette.length >= 2) {
                            secondaryColor = rgbToHex(palette[1][0], palette[1][1], palette[1][2]);
                        }
                    } catch (e) {
                        // Use adjusted brightness as fallback
                    }
                    
                    // Generate palette from dominant color
                    const paletteColors = [
                        dominantHex,
                        adjustBrightness(dominantHex, 30),
                        adjustBrightness(dominantHex, -30),
                        adjustBrightness(dominantHex, 50)
                    ];
                    
                    resolve({
                        colors: paletteColors,
                        cardBackground: secondaryColor
                    });
                } catch (error) {
                    console.warn("Error extracting color:", error);
                    const randomPalette = colorPalettes[Math.floor(Math.random() * colorPalettes.length)];
                    resolve({
                        colors: randomPalette.colors,
                        cardBackground: randomPalette.colors[1]
                    });
                }
            };
            img.onerror = function() {
                console.warn("Error loading image for color extraction");
                const randomPalette = colorPalettes[Math.floor(Math.random() * colorPalettes.length)];
                resolve({
                    colors: randomPalette.colors,
                    cardBackground: randomPalette.colors[1]
                });
            };
            img.src = imageUrl;
        } catch (error) {
            console.warn("Error in color extraction:", error);
            const randomPalette = colorPalettes[Math.floor(Math.random() * colorPalettes.length)];
            resolve({
                colors: randomPalette.colors,
                cardBackground: randomPalette.colors[1]
            });
        }
    });
}

async function getAlbums() {
    albumsList.innerHTML = "";

    try {
        const response = await fetch(url + "albums");
        const data = await response.json();
        const songsResponse = await fetch(url + "songs");
        const songsData = await songsResponse.json();

        if (!response.ok || !data.success) {
            throw new Error("Failed to fetch albums");
        }

        const albums = data.data;
        const songs = songsData.data || [];

        // Group songs by albumId
        const songsByAlbumId = {};
        songs.forEach(song => {
            if (!songsByAlbumId[song.albumId]) {
                songsByAlbumId[song.albumId] = [];
            }
            songsByAlbumId[song.albumId].push(song);
        });

        // Render albums
        for (let index = 0; index < albums.length; index++) {
            const album = albums[index];
            const albumImage = album.imageUrl || placeholderImage;
            const extractedData = await extractColorsFromImage(albumImage);
            const palette = { colors: extractedData.colors };
            const cardBackground = extractedData.cardBackground;
            const albumSongs = songsByAlbumId[album.id] || [];

            const songsList = albumSongs.map(song => `
                    <div class="song" data-song-id="${song.id}" data-album-id="${album.id}" data-title="${song.title}" data-duration="${song.duration}">
                        <span class="playicon">▶</span>
                        <p class="song-display-title">${song.title}</p>
                        <span class="duration song-display-duration">${formatDuration(song.duration)}</span>
                        <div class="song-actions">
                            <button class="song-edit-btn" onclick="editSong(event)">✏️</button>
                        </div>
                    </div>
                  `).join("");

            const createSongRow = `
                <div class="song add-song-row">
                    <input type="text" class="song-title-input" placeholder="Song title" data-album-id="${album.id}">
                    <input type="number" class="song-duration-input" placeholder="Duration (seconds)" min="1" data-album-id="${album.id}">
                    <button class="song-add-btn" onclick="createSongForAlbum(${album.id}, event)">Add</button>
                </div>
            `;

            const songsHtml = songsList.length
                ? songsList + createSongRow
                : `
                    <div class="song empty-state">
                        <span class="playicon" style="opacity: 0.5;">-</span>
                        <p>No songs yet</p>
                        <span class="duration">--:--</span>
                    </div>
                  ` + createSongRow;

            const albumHtml = `
                <div class="album liquid-glass" style="background-color: ${cardBackground}">
                    <div class="albumbg">
                        <div class="blob blob-1" style="background:${palette.colors[0]}"></div>
                        <div class="blob blob-2" style="background:${palette.colors[1]}"></div>
                        <div class="blob blob-3" style="background:${palette.colors[2]}"></div>
                        <div class="blob blob-4" style="background:${palette.colors[3]}"></div>
                    </div>
                    <div class="albumheader" onclick="toggleAlbum(this)">
                        <img src="${albumImage}" alt="${album.title}" class="albumcover">
                        <div class="albuminfo">
                            <h3>${album.title}</h3>
                            <p>${album.artist}</p>
                            <p>${album.year}</p>
                        </div>
                        <span class="chevron">▼</span>
                        <button class="edit-btn" data-album-id="${album.id}" data-title="${album.title}" data-artist="${album.artist}" data-year="${album.year}" onclick="editAlbumBtn(event)">✏️</button>
                        <button class="delete-btn" onclick="deleteAlbumById(${album.id}, event)">🗑️</button>
                    </div>
                    
                    <div class="songs">
                        ${songsHtml}
                    </div>
                </div>
            `;

            albumsList.innerHTML += albumHtml;
        }

        // Add form card at the end
        const formCard = `
            <div class="album liquid-glass add-album-card">
                <h2>Add New Album</h2>
                <form id="addAlbumForm" class="album-form">
                    <div class="form-group">
                        <label for="createTitle">Album Title</label>
                        <input type="text" id="createTitle" placeholder="Enter album title" required>
                    </div>
                    <div class="form-group">
                        <label for="createArtist">Artist</label>
                        <input type="text" id="createArtist" placeholder="Enter artist name" required>
                    </div>
                    <div class="form-group">
                        <label for="createYear">Year</label>
                        <input type="number" id="createYear" placeholder="Enter release year" required>
                    </div>
                    <div class="form-group">
                        <label for="createImage">Album Cover</label>
                        <input type="file" id="createImage" accept="image/*">
                    </div>
                    <button type="button" class="submit-btn" onclick="handleAddAlbum(event)">Add Album</button>
                </form>
            </div>
        `;
        albumsList.innerHTML += formCard;

        console.log(data);
    } catch (error) {
        console.error("Error loading albums:", error);
        albumsList.innerHTML = "<p>Error loading albums</p>";
    }
}

function handleAddAlbum(event) {
    event.preventDefault();
    
    const title = document.getElementById("createTitle").value.trim();
    const artist = document.getElementById("createArtist").value.trim();
    const year = document.getElementById("createYear").value.trim();
    
    if (!title || !artist || !year) {
        alert("Please fill in all required fields");
        return;
    }
    
    createAlbum();
}

function createAlbum() {
    const title = document.getElementById("createTitle").value;
    const artist = document.getElementById("createArtist").value;
    const year = Number(document.getElementById("createYear").value);
    const image = document.getElementById("createImage").files[0];

    const formData = new FormData();
    formData.append("title", title);
    formData.append("artist", artist);
    formData.append("year", year);
    if (image) {
        formData.append("image", image);
    }

    $.ajax({
        url: url + "albums",
        method: "POST",
        data: formData,
        processData: false,
        contentType: false,
        dataType: "json",
        success: function (data) {
            console.log(data);
            document.getElementById("addAlbumForm").reset();
            getAlbums();
        },
        error: function (error) {
            console.log(error);
            alert("Error adding album");
        }
    });
}

function updateAlbum() {
    const id = document.getElementById("updateId").value;
    const title = document.getElementById("updateTitle").value;
    const artist = document.getElementById("updateArtist").value;
    const year = Number(document.getElementById("updateYear").value);

    $.ajax({
        url: url + "albums/" + id,
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify({ title, artist, year }),
        dataType: "json",
        success: function (data) {
            console.log(data);
            getAlbums();
        },
        error: function (error) {
            console.log(error);
        }
    });
}

function editAlbumBtn(event) {
    if (event) {
        event.stopPropagation();
    }

    const btn = event.target.closest(".edit-btn");
    const albumId = btn.dataset.albumId;
    const currentTitle = btn.dataset.title;
    const currentArtist = btn.dataset.artist;
    const currentYear = btn.dataset.year;

    const newTitle = prompt("Edit album title:", currentTitle);
    if (newTitle === null) return;

    const newArtist = prompt("Edit artist name:", currentArtist);
    if (newArtist === null) return;

    const newYear = prompt("Edit release year:", currentYear);
    if (newYear === null) return;

    $.ajax({
        url: url + "albums/" + albumId,
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify({ 
            title: newTitle || currentTitle,
            artist: newArtist || currentArtist,
            year: Number(newYear) || Number(currentYear)
        }),
        dataType: "json",
        success: function (data) {
            console.log(data);
            getAlbums();
        },
        error: function (error) {
            console.log(error);
            alert("Error updating album");
        }
    });
}

function deleteAlbum() {
    const id = document.getElementById("deleteId").value;

    $.ajax({
        url: url + "albums/" + id,
        method: "DELETE",
        dataType: "json",
        success: function (data) {
            console.log(data);
            getAlbums();
        },
        error: function (error) {
            console.log(error);
        }
    });
}

function deleteAlbumById(id, event) {
    if (event) {
        event.stopPropagation();
    }
    
    $.ajax({
        url: url + "albums/" + id,
        method: "DELETE",
        dataType: "json",
        success: function (data) {
            console.log(data);
            getAlbums();
        },
        error: function (error) {
            console.log(error);
        }
    });
}

function getSongs() {
    songsDiv.innerHTML = "";

    $.ajax({
        url: url + "songs",
        method: "GET",
        dataType: "json",
        success: function (data) {
            console.log(data);
            data.data.forEach(element => {
                songsDiv.innerHTML += '<div>';
                songsDiv.innerHTML += `<p>${element.id}</p>`;
                songsDiv.innerHTML += `<p>${element.title}</p>`;
                songsDiv.innerHTML += `<p>${element.duration}</p>`;
                songsDiv.innerHTML += `<p>${element.albumId}</p>`;
                songsDiv.innerHTML += `</div>`;
            });
        },
        error: function (error) {
            console.log(error);
        }
    });
}

function createSong() {
    const title = document.getElementById("createSongTitle").value;
    const duration = Number(document.getElementById("createSongDuration").value);
    const albumId = Number(document.getElementById("createSongAlbumId").value);

    $.ajax({
        url: url + "songs",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({ title, duration, albumId }),
        dataType: "json",
        success: function (data) {
            console.log(data);
            getSongs();
        },
        error: function (error) {
            console.log(error);
        }
    });
}

function createSongForAlbum(albumId, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    const addSongRow = event.target.closest(".add-song-row");
    const titleInput = addSongRow.querySelector(".song-title-input");
    const durationInput = addSongRow.querySelector(".song-duration-input");

    const title = titleInput.value.trim();
    const duration = Number(durationInput.value);

    if (!title) {
        alert("Please enter a song title");
        return;
    }

    if (!duration || duration <= 0) {
        alert("Please enter a valid duration in seconds");
        return;
    }

    $.ajax({
        url: url + "songs",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({ title, duration, albumId }),
        dataType: "json",
        success: function (data) {
            console.log(data);
            titleInput.value = "";
            durationInput.value = "";
            getAlbums();
        },
        error: function (error) {
            console.log(error);
            alert("Error adding song");
        }
    });
}

function editSong(event) {
    if (event) {
        event.stopPropagation();
    }

    const button = event.target.closest(".song-edit-btn");
    const songRow = button.closest(".song");
    const songId = songRow.dataset.songId;
    const albumId = songRow.dataset.albumId;
    const currentTitle = songRow.dataset.title;
    const currentDuration = songRow.dataset.duration;

    const editState = songRow.classList.contains("edit-mode");

    if (!editState) {
        // Enter edit mode
        songRow.classList.add("edit-mode");
        songRow.innerHTML = `
            <input type="text" class="song-edit-title-input" value="${currentTitle}">
            <input type="number" class="song-edit-duration-input" value="${currentDuration}" min="1">
            <div class="song-edit-actions">
                <button class="song-save-btn" onclick="saveSongEdit(event)">✓</button>
                <button class="song-cancel-btn" onclick="cancelSongEdit(event)">✕</button>
            </div>
        `;
    }
}

function saveSongEdit(event) {
    if (event) {
        event.stopPropagation();
    }

    const songRow = event.target.closest(".song");
    const songId = songRow.dataset.songId;
    const albumId = songRow.dataset.albumId;
    const titleInput = songRow.querySelector(".song-edit-title-input");
    const durationInput = songRow.querySelector(".song-edit-duration-input");

    const title = titleInput.value.trim();
    const duration = Number(durationInput.value);

    if (!title) {
        alert("Please enter a song title");
        return;
    }

    if (!duration || duration <= 0) {
        alert("Please enter a valid duration in seconds");
        return;
    }

    $.ajax({
        url: url + "songs/" + songId,
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify({ title, duration, albumId }),
        dataType: "json",
        success: function (data) {
            console.log(data);
            getAlbums();
        },
        error: function (error) {
            console.log(error);
            alert("Error updating song");
        }
    });
}

function cancelSongEdit(event) {
    if (event) {
        event.stopPropagation();
    }

    getAlbums();
}

function updateSong() {
    const id = document.getElementById("updateSongId").value;
    const title = document.getElementById("updateSongTitle").value;
    const duration = Number(document.getElementById("updateSongDuration").value);
    const albumId = Number(document.getElementById("updateSongAlbumId").value);

    $.ajax({
        url: url + "songs/" + id,
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify({ title, duration, albumId }),
        dataType: "json",
        success: function (data) {
            console.log(data);
            getSongs();
        },
        error: function (error) {
            console.log(error);
        }
    });
}

function deleteSong() {
    const id = document.getElementById("deleteSongId").value;

    $.ajax({
        url: url + "songs/" + id,
        method: "DELETE",
        dataType: "json",
        success: function (data) {
            console.log(data);
            getSongs();
        },
        error: function (error) {
            console.log(error);
        }
    });
}





function toggleAlbum(header) {
    const albumCard = header.closest('.album');
    if (albumCard) {
        albumCard.classList.toggle('open');
    }
}

// Load albums on page load
window.addEventListener('DOMContentLoaded', function() {
    getAlbums();
});