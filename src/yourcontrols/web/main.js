var connect_button = document.getElementById("connect-button");
var server_button = document.getElementById("server-button");
var settings_button = document.getElementById("settings-button");
var alert = document.getElementById("alert");
var version_alert_text = document.getElementById("version-alert-text");
var overloaded_alert = document.getElementById("overloaded-alert");
var fs2020List = document.getElementById("fs2020-list");
var fs2024List = document.getElementById("fs2024-list");

var nav_bar = document.getElementById("nav");
var server_client_page = document.getElementById("server-client-page");
var server_page_button = document.getElementById("server-page");
var client_page_button = document.getElementById("client-page");
var connection_list_button = document.getElementById("connection-page");
var aircraft_list_button = document.getElementById("aircraft-page");

var port_input_host = document.getElementById("port-input-host");

var username = document.getElementById("username-input");
// 直连专用版：无会话代码输入框
var timeout_input = document.getElementById("timeout-input");
var theme_selector = document.getElementById("theme-select");
var streamer_mode = document.getElementById("streamer-mode");
var instructor_mode = document.getElementById("instructor-mode");

var username_div = document.getElementById("username-div");
var port_div = document.getElementById("port-div");
var server_div = document.getElementById("server-div");

var rectangle_status = document.getElementById("rectangle-status");
// Radios（直连专用版：仅保留 IP 协议选择，连接方式固定为直连）
var session_ip4radio = document.getElementById("session-ip4");
var server_ip4radio = document.getElementById("server-ip4");
var session_ip6radio = document.getElementById("session-ip6");
var server_ip6radio = document.getElementById("server-ip6");

// 直连专用版：无会话代码区域
var sessionIpRadios = document.getElementById("session-ip-radios");
var joinIpDiv = document.getElementById("join-ip-div");
var joinPortDiv = document.getElementById("join-port-div");
var joinIpInput = document.getElementById("join-ip-input");
var joinPortInput = document.getElementById("join-port-input");

// Network
var downloadBandwidth = document.getElementById("download-bandwidth");
var downloadRate = document.getElementById("download-rate");
var uploadBandwidth = document.getElementById("upload-bandwidth");
var uploadRate = document.getElementById("upload-rate");
var networkLoss = document.getElementById("network-loss");
var ping = document.getElementById("network-ping");

var forceButton = document.getElementById("force-button");
var observerButton = document.getElementById("observer-button");

var is_connected = false;
var is_client = false;
var on_client = true;
var has_control = false;

var cacheIpInput = "";
var cacheSessionInput = "";
var session_code = "";

var settings = {};

var mediaQueryList = window.matchMedia("(prefers-color-scheme: dark)");

// Connection List
var connectionList = new ConnectionList(
    document.getElementById("connection-list")
);
// General functions
function invoke(data) {
    window.external.invoke(JSON.stringify(data));
}

function SetStuffVisible(connected) {
    if (connected) {
        if (is_client) {
            $("#host-div").attr("hidden", connected);
            $("#network-div").appendTo("#top-right-card")
        } else {
            $("#join-div").attr("hidden", connected);
            $("#network-div").appendTo("#top-left-card")
        }
    } else {
        $("#join-div").attr("hidden", false);
        $("#host-div").attr("hidden", false);
    }

    $("#settings-div").attr("hidden", connected);
    $("#settings-connected-message").attr("hidden", !connected);
    $("#network-div").attr("hidden", !connected);
}

function ResetForm() {
    connect_button.updatetext("success", "连接");
    server_button.updatetext("primary", "启动服务器");
}

function FormButtonsDisabled(disabled) {
    connect_button.disabled = disabled;
    server_button.disabled = disabled;
    settings_button.disabled = disabled;
}

function OnConnected() {
    connect_button.updatetext("danger", "断开连接");
    server_button.updatetext("danger", "停止服务器");
    observerButton.hidden = false;

    FormButtonsDisabled(false);
    is_connected = true;

    port_input_host.disabled = true;
    session_ip4radio.disabled = true;
    server_ip4radio.disabled = true;
    session_ip6radio.disabled = true;
    server_ip6radio.disabled = true;

    joinIpInput.disabled = true;
    joinPortInput.disabled = true;

    if (streamer_mode.checked) {
        joinIpInput.value = joinIpInput.value.split(/\d/).join("X");
        $("#external-ipv4").text("显示 IPv4");
        $("#external-ipv6").text("显示 IPv6");
    }

    SetStuffVisible(true);

    if (typeof EmulatorSetConnectionState === "function") {
        EmulatorSetConnectionState(true, is_client);
    }
}

function OnDisconnect(text) {
    alert.updatetext("danger", text);
    is_connected = false;
    is_client = false;
    FormButtonsDisabled(false);
    port_input_host.disabled = false;

    session_ip4radio.disabled = false;
    server_ip4radio.disabled = false;
    session_ip6radio.disabled = false;
    server_ip6radio.disabled = false;

    joinIpInput.disabled = false;
    joinPortInput.disabled = false;

    connectionList.clear();

    joinIpInput.value = cacheIpInput;
    forceButton.hidden = true;

    observerButton.hidden = true;

    $("#session-id").hide()
    $("#external-ipv4").show();
    $("#external-ipv6").show();
    session_code = ""

    ResetForm();
    SetStuffVisible(false);

    if (typeof EmulatorSetConnectionState === "function") {
        EmulatorSetConnectionState(false, false);
    }
}

function SetSessionCode(code) {
    // 直连专用版：不使用会话代码，始终隐藏
    session_code = code
    $("#external-ipv4").show();
    $("#external-ipv6").show();
    $("#session-id").hide()
}

function ServerClientPageChange(isClient) {
    server_client_page.hidden = false;
    on_client = isClient;
    connect_button.disabled = !isClient;
    server_button.disabled = isClient;
}

function Validate(e, isValid) {
    e.classList.add(isValid ? "is-valid" : "is-invalid");
    e.classList.remove(isValid ? "is-invalid" : "is-valid");
    return isValid;
}

function ValidateInt(e) {
    return Validate(e, e.value.match(/\d+/gi));
}

function ValidateName(e) {
    return Validate(e, e.value.trim() != "");
}

function ValidateIp(e) {
    return Validate(
        e,
        e.value.match(
            /^(([0-9]|[1-9][0-9]|1[0-9]{2}|2[0-4][0-9]|25[0-5])\.){3}([0-9]|[1-9][0-9]|1[0-9]{2}|2[0-4][0-9]|25[0-5])$/gi
        ) ||
        e.value.match(
            /(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))/gi
        )
    );
}

function ValidateHostname(e) {
    return Validate(
        e,
        e.value.match(
            /^(([a-zA-Z0-9]|[a-zA-Z0-9][a-zA-Z0-9\-]*[a-zA-Z0-9])\.)*([A-Za-z0-9]|[A-Za-z0-9][A-Za-z0-9\-]*[A-Za-z0-9])$/gi
        )
    );
}

function LoadSettings(newSettings) {
    // 修复：仅当配置中有值时才覆盖，避免程序启动时清空用户已输入的内容
    if (newSettings.port) {
        joinPortInput.value = newSettings.port;
        port_input_host.value = newSettings.port;
    }

    if (newSettings.ip) {
        joinIpInput.value = newSettings.ip;
    }

    streamer_mode.checked = newSettings.streamer_mode;
    instructor_mode.checked = newSettings.instructor_mode;

    if (newSettings.name !== undefined && newSettings.name !== null && newSettings.name.trim() !== "") {
        username.value = newSettings.name;
    }
    if (newSettings.conn_timeout) {
        timeout_input.value = newSettings.conn_timeout;
    }
    theme_selector.checked = newSettings.ui_dark_theme;

    setTheme(newSettings.ui_dark_theme);

    settings = newSettings;
}

function UpdateMetrics(metrics) {
    downloadBandwidth.textContent =
        "↓ " + metrics.receiveBandwidth.toFixed(2) + " KB/s";
    downloadRate.textContent = Math.floor(metrics.receivePackets) + " 数据包/秒";
    uploadBandwidth.textContent =
        "↑ " + metrics.sentBandwidth.toFixed(2) + " KB/s";
    uploadRate.textContent = Math.floor(metrics.sentPackets) + " 数据包/秒";
    networkLoss.textContent =
        (metrics.packetLoss * 100).toFixed(2) + "% 丢包";
    ping.textContent = metrics.ping.toFixed(0) + " 毫秒";
}

// Handle server messages
function MessageReceived(data) {
    switch (data["type"]) {
        case "attempt":
            alert.updatetext("warning", "正在尝试连接…");
            break;
        case "connected":
            is_client = true;
            alert.updatetext("success", "已连接到服务器。");
            connect_button.updatetext("danger", "断开连接");
            $("#not_server_running").append(forceButton);
            OnConnected();
            break;
        case "server_fail":
            OnDisconnect("服务器启动失败。原因：" + data["data"]);
            break;
        case "client_fail":
            OnDisconnect("客户端已断开。原因：" + data["data"]);
            break;
        case "server":
            is_client = false;
            alert.updatetext("success", "服务器已启动！");
            $("#not_user_client").append(forceButton);
            OnConnected();
            break;
        case "host":
            is_client = false;
            forceButton.hidden = false;
            $("#not_server_running").append(forceButton);
            alert.updatetext("success", "你正在托管会话！");
            break;
        case "error":
            alert.updatetext("danger", data["data"]);
            FormButtonsDisabled(false);
            ResetForm();
            break;
        case "control":
            has_control = true;
            connectionList.update();
            connectionList.hideStatusText();
            rectangle_status.style.backgroundColor = "cyan";
            forceButton.hidden = true;
            break;
        case "lostcontrol":
            has_control = false;
            connectionList.update();
            rectangle_status.style.backgroundColor = "red";
            forceButton.hidden = false;
            break;
        case "overloaded":
            overloaded_alert.hidden = false;
            break;
        case "stable":
            overloaded_alert.hidden = true;
            break;
        case "newconnection":
            connectionList.add(data["data"]);
            setTheme(settings.ui_dark_theme);
            break;
        case "lostconnection":
            connectionList.remove(data["data"]);
            break;
        // Observing
        case "observing":
            rectangle_status.style.backgroundColor = "grey";
            forceButton.hidden = true;
            observerButton.hidden = true;
            break;
        case "stop_observing":
            rectangle_status.style.backgroundColor = "red";
            forceButton.hidden = false;
            observerButton.hidden = false;
            break;
        // Other client
        case "set_observing":
            connectionList.setObserver(data["data"], true, !is_client);
            break;
        case "set_not_observing":
            connectionList.setObserver(data["data"], false);
            break;
        // Other client
        case "set_incontrol":
            connectionList.setInControl(data["data"]);
            break;
        // Add possible aircraft
        case "add_fs2020_aircraft":
            fs2020List.addAircraft(data["data"]);
            break;
        case "add_fs2024_aircraft":
            fs2024List.addAircraft(data["data"]);
            break;
        case "version":
            // 直连专用版：屏蔽版本更新弹窗，避免更新覆盖汉化
            break;
        case "update_failed":
            updateFailed();
            break;
        case "config_msg":
            LoadSettings(JSON.parse(data["data"]));
            break;
        case "metrics":
            UpdateMetrics(JSON.parse(data["data"]));
            break;
        case "session":
            SetSessionCode(data["data"])
            break;
        case "set_aircraft":
            SetAircraftUI(data["data"])
            break;
    }

    if (typeof EmulatorMessageReceived === "function") {
        EmulatorMessageReceived(data);
    }
}

// Init
window.addEventListener("load", function () {
    invoke({
        type: "startup",
    });
});

function setTheme(isDarkTheme) {
    if (isDarkTheme) {
        var elements = document.getElementsByClassName("themed");
        for (var i = 0; i < elements.length; i++) {
            elements[i].classList.add("bg-dark");
            elements[i].classList.add("text-white");
            elements[i].classList.remove("bg-white");
            elements[i].classList.remove("text-black");
        }
    } else {
        var elements = document.getElementsByClassName("themed");
        for (var i = 0; i < elements.length; i++) {
            elements[i].classList.remove("bg-dark");
            elements[i].classList.remove("text-white");
            elements[i].classList.add("bg-white");
            elements[i].classList.add("text-black");
        }
    }
}

function UpdateAircraft(filename, sim) {
    invoke({
        type: "loadAircraft",
        config_file_name: filename,
        sim: sim,
    });
}

function SetAircraftUI(filename) {
    let baseName = filename.split(/(\\|\/)/g).pop();

    if (filename.indexOf("FS2020") !== -1) {
        fs2020List.value = baseName;
    } else if (filename.indexOf("FS2024") !== -1) {
        fs2024List.value = baseName;
    }
}


// Buttons functions

connect_button.updatetext = function (typeString, text) {
    connect_button.className = connect_button.className.replace(
        /btn-\w+/gi,
        "btn-" + typeString
    );
    connect_button.innerHTML = text;
};

server_button.updatetext = function (typeString, text) {
    server_button.className = server_button.className.replace(
        /btn-\w+/gi,
        "btn-" + typeString
    );
    server_button.innerHTML = text;
};

alert.updatetext = function (typeString, text) {
    alert.className = alert.className.replace(
        /alert-\w+/gi,
        "alert-" + typeString
    );
    // Only change text, do not get rid of rectangle
    alert.childNodes[0].nodeValue = text;
};

joinPortInput.addEventListener("change", function () {
    port_input_host.value = joinPortInput.value;
});

port_input_host.addEventListener("change", function () {
    joinPortInput.value = port_input_host.value;
});

forceButton.addEventListener("click", function () {
    invoke({
        type: "forceTakeControl",
    });
    forceButton.hidden = true;
});

observerButton.addEventListener("click", function () {
    invoke({
        type: "goObserver",
    });
    observerButton.hidden = true;
});

fs2020List.addEventListener("change", function () {
    UpdateAircraft(this.value, "FS2020");
    fs2024List.value = "";
});

fs2024List.addEventListener("change", function () {
    UpdateAircraft(this.value, "FS2024");
    fs2020List.value = "";
});

timeout_input.addEventListener('input', function () {
    if (parseInt(this.value) > 10) {
        this.value = 10;
    }
    if (parseInt(this.value) < 1) {
        this.value = 1;
    }
});

$("#settings-form").submit(function (e) {
    e.preventDefault();

    var newSettings = {};

    newSettings.name = username.value;
    newSettings.conn_timeout = ValidateInt(timeout_input)
        ? parseInt(timeout_input.value)
        : null;
    newSettings.ui_dark_theme = theme_selector.checked;
    newSettings.streamer_mode = streamer_mode.checked;
    newSettings.instructor_mode = instructor_mode.checked;

    for (key in newSettings) {
        if (newSettings[key] === null) {
            return;
        }
        settings[key] = newSettings[key];
    }

    LoadSettings(settings);
    invoke({
        type: "updateConfig",
        new_config: settings,
    });
});

$("#server-button").click(function (e) {
    e.preventDefault()

    if (is_connected) {
        invoke({
            type: "disconnect",
        });
        return;
    }

    // 直连专用版：连接方式固定为 direct
    const method = "direct";
    const port_ok = ValidateInt(port_input_host);

    if (!port_ok || !ValidateName(username)) {
        return;
    }

    FormButtonsDisabled(true);

    if (fs2020List.value !== "") {
        UpdateAircraft(fs2020List.value, "FS2020");
    } else if (fs2024List.value !== "") {
        UpdateAircraft(fs2024List.value, "FS2024");
    }
    invoke({
        type: "startServer",
        port: parseInt(port_input_host.value) || 0,
        is_ipv6: server_ip6radio.checked,
        use_upnp: true,
        username: username.value,
        method: method,
    });
});

$("#connect-button").click(function (e) {
    e.preventDefault()

    if (is_connected) {
        invoke({
            type: "disconnect",
        });
        return;
    }

    var validname = ValidateName(username);

    if (!validname) {
        return;
    }

    cacheIpInput = joinIpInput.value.trim();

    var data = {
        type: "connect",
        username: username.value.trim(),
        method: "direct",
        isipv6: session_ip6radio.checked,
    };

    // 直连专用版：必须提供 IP 或主机名
    if (ValidateIp(joinIpInput)) {
        data["ip"] = cacheIpInput;
    } else if (ValidateHostname(joinIpInput)) {
        data["hostname"] = cacheIpInput;
    } else {
        return;
    }

    if (!ValidateInt(joinPortInput)) {
        return;
    }

    data["session_id"] = null;
    data["port"] = parseInt(joinPortInput.value);

    FormButtonsDisabled(true);
    invoke(data);
});

function update() {
    invoke({
        type: "runUpdater",
    });
    version_alert_button.classList.add("btn-primary");
    version_alert_button.classList.remove("btn-danger");
    version_alert_button.innerHTML = "正在下载…";
    version_alert_button.disabled = true;
}

function updateFailed() {
    version_alert_button.classList.remove("btn-primary");
    version_alert_button.classList.add("btn-danger");
    version_alert_button.innerHTML = "下载失败，重试？";
    version_alert_button.disabled = false;
}

version_alert_button.onclick = update;

fs2020List.addAircraft = function (aircraftName) {
    const newButton = document.createElement("option");
    newButton.className = "list-group-item list-group-item-action aircraft-list-entry themed";
    newButton.innerHTML = aircraftName.replace(".yaml", "");
    newButton.value = aircraftName;

    fs2020List.appendChild(newButton);
};
fs2024List.addAircraft = function (aircraftName) {
    const newButton = document.createElement("option");
    newButton.className = "list-group-item list-group-item-action aircraft-list-entry themed";
    newButton.innerHTML = aircraftName.replace(".yaml", "");
    newButton.value = aircraftName;

    fs2024List.appendChild(newButton);
};

$(function () {
    $('[data-toggle="tooltip"]').tooltip();

    $.ajax({
        url: "https://api.ipify.org",
        async: true,
    })
        .done(function (ip) {
            $("#external-ipv4").click(function () {
                if ($("#external-ipv4").text() == "显示 IPv4") {
                    $("#external-ipv4").text("IPv4：" + ip);
                } else {
                    $("#external-ipv4").text("显示 IPv4");
                }
            });
            $("#external-ipv4").text("IPv4：" + ip);
        })
        .fail(function () {
            $("#external-ipv4").hide();
        });

    $.ajax({
        url: "https://api6.ipify.org",
        async: true,
    })
        .done(function (ip) {
            $("#external-ipv6").click(function () {
                if ($("#external-ipv6").text() == "显示 IPv6") {
                    $("#external-ipv6").text("IPv6：" + ip);
                } else {
                    $("#external-ipv6").text("显示 IPv6");
                }
            })
            $("#external-ipv6").text("IPv6：" + ip);
        })
        .fail(function () {
            $("#external-ipv6").hide();
        });
});
