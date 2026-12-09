/*
 * Synth City Radio — Glasshouse QML Screen Saver
 *
 * Designed for LG webOS qml-runner (QtQuick 2.4 + Eos.Window 0.1).
 * Displays curated synthwave & cityscape backgrounds with Ken Burns motion,
 * live Synth City Radio Now Playing metadata, and a circular neon beat pulse.
 */
import QtQuick 2.4
import Eos.Window 0.1

WebOSWindow {
    id: win
    width: 1920
    height: 1080
    windowType: "_WEBOS_WINDOW_TYPE_SCREENSAVER"
    appId: "com.webos.app.screensaver"
    title: "Screen Saver"
    visible: true
    color: "black"

    property int level: __TVWEB_LEVEL__
    property real brightnessFactor: Math.max(0.22, Math.min(1.0, level / 100.0))

    property int slideIndex: 0
    property bool useLayerA: true
    property string nowTitle: "Synth City Radio"
    property string nowArtist: "24/7 Synthwave & Retrowave"
    property string nowArt: ""
    property real beatPhase: 0.0

    property var frames: [
        { url: "https://images.unsplash.com/photo-1706466615917-e44750d177d7?fm=jpg&q=75&w=1280&auto=format&fit=crop", source: "UNSPLASH / SYNTHWAVE", title: "Retrowave Setting Sun", credit: "Neeqolah Creative Works" },
        { url: "https://images.pexels.com/photos/29764256/pexels-photo-29764256/free-photo-of-surreal-geometric-landscape-with-reflections.jpeg?auto=compress&w=1280", source: "PEXELS / SYNTHWAVE", title: "Geometric Horizon Reflections", credit: "Steve A Johnson" },
        { url: "https://images.unsplash.com/photo-1511447333015-45b65e60f6d5?fm=jpg&q=75&w=1280&auto=format&fit=crop", source: "UNSPLASH / SYNTHWAVE", title: "Purple & Black Pyramid", credit: "Sandro Katalina" },
        { url: "https://images.pexels.com/photos/29506609/pexels-photo-29506609/free-photo-of-abstract-neon-light-on-dark-background.jpeg?auto=compress&w=1280", source: "PEXELS / SYNTHWAVE", title: "Neon Light Composition", credit: "Steve A Johnson" },
        { url: "https://images.unsplash.com/photo-1783191250657-e5f7a17ea465?fm=jpg&q=75&w=1280&auto=format&fit=crop", source: "UNSPLASH / SYNTHWAVE", title: "Geometric Blue & Pink Light", credit: "Sam Roy" },
        { url: "https://images.pexels.com/photos/10722230/pexels-photo-10722230.jpeg?auto=compress&w=1280", source: "PEXELS / SYNTHWAVE", title: "Neon Light Trails", credit: "Nothing Ahead" },
        { url: "https://images.unsplash.com/photo-1642516303080-431f6681f864?fm=jpg&q=75&w=1280&auto=format&fit=crop", source: "UNSPLASH / SYNTHWAVE", title: "Pink & Purple 3D Render", credit: "Maxim Berg" },
        { url: "https://images.pexels.com/photos/26559580/pexels-photo-26559580/free-photo-of-a-purple-and-blue-abstract-background-with-shattered-glass.jpeg?auto=compress&w=1280", source: "PEXELS / SYNTHWAVE", title: "Purple & Blue Refraction", credit: "Pachon in Motion" },
        { url: "https://images.unsplash.com/flagged/photo-1595524288414-a7fda0a12d0c?fm=jpg&q=75&w=1280&auto=format&fit=crop", source: "UNSPLASH / SYNTHWAVE", title: "Blue Light Tunnel at Night", credit: "Alek Kalinowski" },
        { url: "https://images.pexels.com/photos/8107940/pexels-photo-8107940.jpeg?auto=compress&w=1280", source: "PEXELS / SYNTHWAVE", title: "Neon Cyberpunk Cityscape", credit: "Mikhail Nilov" },
        { url: "https://images.unsplash.com/photo-1649195549878-dbf656afa6d1?fm=jpg&q=75&w=1280&auto=format&fit=crop", source: "UNSPLASH / SYNTHWAVE", title: "Purple Neon Sign", credit: "David Arrowsmith" },
        { url: "https://images.pexels.com/photos/10194139/pexels-photo-10194139.jpeg?auto=compress&w=1280", source: "PEXELS / SYNTHWAVE", title: "Digital Synth Landscape", credit: "Steve A Johnson" },
        { url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?fm=jpg&q=75&w=1280&auto=format&fit=crop", source: "UNSPLASH / SYNTHWAVE", title: "Retro Console & Joystick", credit: "Lorenzo Herrera" },
        { url: "https://images.pexels.com/photos/39531609/pexels-photo-39531609/free-photo-of-vivid-abstract-3d-terrain-in-rainbow-colors.jpeg?auto=compress&w=1280", source: "PEXELS / SYNTHWAVE", title: "Vivid 3D Terrain", credit: "Mahmoud Ramadan" }
    ]

    function currentFrame() {
        return frames[slideIndex % frames.length];
    }

    function advanceSlide() {
        slideIndex = Math.floor(Math.random() * frames.length);
        var f = currentFrame();
        useLayerA = !useLayerA;
        if (useLayerA) {
            imgA.source = f.url;
            imgA.scale = 1.0;
            kenA.restart();
        } else {
            imgB.source = f.url;
            imgB.scale = 1.0;
            kenB.restart();
        }
        txtSource.text = f.source;
        txtTitle.text = f.title;
        txtCredit.text = "Photograph by " + f.credit;
    }

    function fetchNowPlaying() {
        var xhr = new XMLHttpRequest();
        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4 && xhr.status === 200) {
                try {
                    var data = JSON.parse(xhr.responseText);
                    var song = data && data.now_playing && data.now_playing.song;
                    if (song) {
                        nowTitle = song.title || "Synth City Radio";
                        nowArtist = song.artist || "Live Stream";
                        if (song.art) nowArt = song.art;
                    }
                } catch (e) {}
            }
        };
        xhr.open("GET", "https://a5.asurahosting.com/api/nowplaying/synth_city_radio");
        xhr.send();
    }

    Component.onCompleted: {
        advanceSlide();
        fetchNowPlaying();
        try {
            Qt.createQmlObject(
                'import QtMultimedia 5.0; Audio { source: "https://a5.asurahosting.com/listen/synth_city_radio/radio.mp3"; autoPlay: true; volume: 0.75 }',
                win,
                "radioAudio"
            );
        } catch (e) {}
    }

    Rectangle {
        id: stage
        anchors.fill: parent
        color: "#030711"
        opacity: brightnessFactor

        Image {
            id: imgA
            anchors.fill: parent
            fillMode: Image.PreserveAspectCrop
            asynchronous: true
            opacity: useLayerA ? 1.0 : 0.0
            Behavior on opacity { NumberAnimation { duration: 2200 } }
            NumberAnimation on scale {
                id: kenA
                from: 1.0
                to: 1.08
                duration: 18000
            }
        }

        Image {
            id: imgB
            anchors.fill: parent
            fillMode: Image.PreserveAspectCrop
            asynchronous: true
            opacity: useLayerA ? 0.0 : 1.0
            Behavior on opacity { NumberAnimation { duration: 2200 } }
            NumberAnimation on scale {
                id: kenB
                from: 1.0
                to: 1.08
                duration: 18000
            }
        }

        // Bottom dark scrim for readability
        Rectangle {
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.bottom: parent.bottom
            height: 460
            gradient: Gradient {
                GradientStop { position: 0.0; color: "#0002060b" }
                GradientStop { position: 1.0; color: "#e602060b" }
            }
        }

        // Top-left brand badge
        Column {
            anchors.left: parent.left
            anchors.top: parent.top
            anchors.leftMargin: 56
            anchors.topMargin: 42
            spacing: 4

            Row {
                spacing: 10
                Rectangle {
                    width: 10
                    height: 10
                    radius: 5
                    y: 4
                    color: "#18d6ff"
                }
                Text {
                    text: "SCR / CITY FRAMES"
                    color: "#b3edfc"
                    font.pixelSize: 16
                    font.bold: true
                    font.letterSpacing: 3
                }
            }
            Text {
                text: "Radio & city views"
                color: "#ced8e7"
                font.pixelSize: 16
            }
        }

        // Bottom-left caption
        Column {
            anchors.left: parent.left
            anchors.bottom: parent.bottom
            anchors.leftMargin: 56
            anchors.bottomMargin: 56
            spacing: 6

            Text {
                id: txtSource
                color: "#b3edfc"
                font.pixelSize: 16
                font.bold: true
                font.letterSpacing: 3
            }
            Text {
                id: txtTitle
                color: "#eff7ff"
                font.pixelSize: 48
                font.bold: true
            }
            Text {
                id: txtCredit
                color: "#ced8e7"
                font.pixelSize: 20
            }
        }

        // Bottom-right circular beat visualizer
        Canvas {
            id: vizCanvas
            width: 280
            height: 280
            anchors.right: parent.right
            anchors.bottom: npCard.top
            anchors.rightMargin: 56
            anchors.bottomMargin: 18

            onPaint: {
                var ctx = getContext("2d");
                var w = width;
                var h = height;
                var cx = w / 2;
                var cy = h / 2;
                ctx.clearRect(0, 0, w, h);

                var kick = Math.pow(Math.max(0, Math.sin(beatPhase)), 4);
                var orbR = 34 + kick * 22;

                var grad = ctx.createRadialGradient(cx, cy - orbR * 0.25, 3, cx, cy, orbR);
                grad.addColorStop(0, "rgba(255, 75, 165, 0.92)");
                grad.addColorStop(0.65, "rgba(130, 80, 255, 0.65)");
                grad.addColorStop(1, "rgba(24, 214, 255, 0.95)");

                ctx.beginPath();
                ctx.arc(cx, cy, orbR, 0, Math.PI * 2);
                ctx.fillStyle = grad;
                ctx.fill();
                ctx.lineWidth = 2.5;
                ctx.strokeStyle = "#b3edfc";
                ctx.stroke();

                var bars = 48;
                var half = bars / 2;
                var ringR = 66 + kick * 12;
                for (var j = 0; j < bars; j++) {
                    var sym = j <= half ? j : bars - j;
                    var amp = 0.25 + 0.65 * Math.abs(Math.sin(beatPhase * 1.3 + sym * 0.35)) * (0.6 + kick);
                    var len = 8 + amp * 58;
                    var ang = -Math.PI / 2 + (j / bars) * Math.PI * 2;
                    var x1 = cx + Math.cos(ang) * ringR;
                    var y1 = cy + Math.sin(ang) * ringR;
                    var x2 = cx + Math.cos(ang) * (ringR + len);
                    var y2 = cy + Math.sin(ang) * (ringR + len);
                    var vt = (Math.sin(ang) + 1) / 2;
                    ctx.beginPath();
                    ctx.moveTo(x1, y1);
                    ctx.lineTo(x2, y2);
                    ctx.lineWidth = 3.6;
                    ctx.lineCap = "round";
                    ctx.strokeStyle = vt < 0.5 ? "#24f2ff" : "#ff3ea5";
                    ctx.stroke();
                }
            }
        }

        // Bottom-right Now Playing card
        Rectangle {
            id: npCard
            width: 460
            height: 92
            radius: 16
            color: "#b00c192b"
            border.color: "#44d3e8f5"
            border.width: 1
            anchors.right: parent.right
            anchors.bottom: parent.bottom
            anchors.rightMargin: 56
            anchors.bottomMargin: 52

            Row {
                anchors.fill: parent
                anchors.margins: 14
                spacing: 14

                Image {
                    width: 64
                    height: 64
                    source: nowArt
                    fillMode: Image.PreserveAspectCrop
                    visible: nowArt !== ""
                }

                Column {
                    y: 2
                    spacing: 3
                    width: 340

                    Text {
                        text: "SYNTH CITY RADIO  •  LIVE"
                        color: "#83f1ca"
                        font.pixelSize: 12
                        font.bold: true
                        font.letterSpacing: 2
                    }
                    Text {
                        text: nowTitle
                        color: "#eff7ff"
                        font.pixelSize: 20
                        font.bold: true
                        elide: Text.ElideRight
                        width: parent.width
                    }
                    Text {
                        text: nowArtist
                        color: "#ced8e7"
                        font.pixelSize: 16
                        elide: Text.ElideRight
                        width: parent.width
                    }
                }
            }
        }
    }

    Timer {
        interval: 15000
        running: true
        repeat: true
        onTriggered: {
            advanceSlide();
            fetchNowPlaying();
        }
    }

    Timer {
        interval: 33
        running: true
        repeat: true
        onTriggered: {
            beatPhase += 0.16;
            vizCanvas.requestPaint();
        }
    }
}
