const url = "http://localhost:3300/api/";
const albumsDiv = document.getElementById("albums");
const songsDiv = document.getElementById("songs");
const getAlbumsButton = document.getElementById("getAlbumsButton");
const createAlbumButton = document.getElementById("createAlbumButton");
const updateAlbumButton = document.getElementById("updateAlbumButton");
const deleteAlbumButton = document.getElementById("deleteAlbumButton");
const getSongsButton = document.getElementById("getSongsButton");
const createSongButton = document.getElementById("createSongButton");
const updateSongButton = document.getElementById("updateSongButton");
const deleteSongButton = document.getElementById("deleteSongButton");

async function getAlbums() {
    albumsDiv.innerHTML = "";

    $.ajax({
        url: url + "albums",
        method: "GET",
        dataType: "json",
        success: function (data) {
            console.log(data);
            data.data.forEach(element => {
                albumsDiv.innerHTML+='<div>';
                albumsDiv.innerHTML += `<p>${element.id}</p>`;
                albumsDiv.innerHTML += `<p>${element.title}</p>`;
                albumsDiv.innerHTML += `<p>${element.artist}</p>`;
                albumsDiv.innerHTML += `<p>${element.year}</p>`;
                albumsDiv.innerHTML += `<img src="${element.imageUrl}" alt="${element.title}">`;
                albumsDiv.innerHTML += `</div>`;
            });
        },
        error: function (error) {
            console.log(error);
        }
    });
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
            getAlbums();
        },
        error: function (error) {
            console.log(error);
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





const albums = [
    {
      colors: ['#0a4a7a', '#1ab8d4', '#0d2a4a', '#06c4e8'],
    },
    {
      colors: ['#5c0d8c', '#c040e8', '#3a005e', '#7b20c0'],
    },
    {
      colors: ['#a01010', '#e84010', '#6a0808', '#ff5020'],
    },
    {
      colors: ['#1e4020', '#70a060', '#0e2810', '#4a7840'],
    },
    {
      colors: ['#181858', '#5050c8', '#0c0c3a', '#3030a8'],
    },
    {
      colors: ['#b0105a', '#e840a0', '#780840', '#f060c0'],
    },
  ];

  /* ─── STATE ─────────────────────────────────────────────────────────── */
let current = 0;

/* ─── DOM REFS ──────────────────────────────────────────────────────── */
const blobs   = [1,2,3,4].map(n => document.getElementById('ab' + n));

/* ─── APPLY PALETTE ─────────────────────────────────────────────────── */
function applyAlbumColors(index) {
const album  = albums[index];

/* Update blobs */
blobs.forEach((b, i) => {
    b.style.background = album.colors[i];
    });
}

function toggleAlbum(card) {
    card.style.display="flex";
    card.classList.toggle('open');
}

  /* Init */
  applyAlbumColors(3);