/*
 * FakeDeafen - Vencord userplugin
 * Copyright (c) 2025 AdVmmE
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import { ApplicationCommandInputType, sendBotMessage } from "@api/Commands";
import { definePluginSettings } from "@api/Settings";
import definePlugin, { OptionType } from "@utils/types";
import { findByProps } from "@webpack";

const PLUGIN_NAME = "FakeDeafen";

const settings = definePluginSettings({
    fakeMute: {
        name: "Fake mute",
        description: "Others see you as muted; you can still speak.",
        type: OptionType.BOOLEAN,
        default: false,
    },
    fakeDeafen: {
        name: "Fake deafen",
        description: "Others see you as deafened; you can still hear.",
        type: OptionType.BOOLEAN,
        default: false,
    },
});

let originalSend: ((op: number, data: unknown, ...args: unknown[]) => unknown) | null = null;

function getMediaEngineStore() {
    return findByProps("isDeaf", "isMute");
}

function refreshVoiceState() {
    const ChannelStore = findByProps("getChannel", "getDMFromUserId");
    const SelectedChannelStore = findByProps("getVoiceChannelId");
    const wsModule = findByProps("getSocket");
    const MediaEngineStore = getMediaEngineStore();

    if (!wsModule || !SelectedChannelStore) return;

    const socket = wsModule.getSocket();
    const channelId = SelectedChannelStore.getVoiceChannelId();
    const channel = channelId ? ChannelStore?.getChannel(channelId) : null;

    if (!socket || !channelId) return;

    try {
        socket.send(4, {
            guild_id: channel?.guild_id ?? null,
            channel_id: channelId,
            self_mute: MediaEngineStore?.isMute() ?? false,
            self_deaf: MediaEngineStore?.isDeaf() ?? false,
            self_video: false,
            flags: 0,
        });
    } catch (error) {
        console.error("[FakeDeafen] Failed to refresh voice state:", error);
    }
}

function applyGatewayPatch() {
    const wsModule = findByProps("getSocket");
    if (!wsModule) return;

    const socket = wsModule.getSocket();
    if (!socket || originalSend) return;

    originalSend = socket.send.bind(socket);

    socket.send = function (op: number, data: Record<string, unknown>, ...args: unknown[]) {
        if (op === 4 && data) {
            const { fakeMute, fakeDeafen } = settings.store;
            const MediaEngineStore = getMediaEngineStore();

            if (fakeMute && (data.self_mute || MediaEngineStore?.isMute?.())) {
                data.self_mute = true;
            }
            if (fakeDeafen && (data.self_deaf || MediaEngineStore?.isDeaf?.())) {
                data.self_deaf = true;
            }
        }

        return originalSend!.apply(this, [op, data, ...args]);
    };
}

function removeGatewayPatch() {
    const wsModule = findByProps("getSocket");
    if (!wsModule || !originalSend) return;

    const socket = wsModule.getSocket();
    if (socket) socket.send = originalSend;
    originalSend = null;
}

function statusText() {
    const { fakeMute, fakeDeafen } = settings.store;
    if (!fakeMute && !fakeDeafen) return "Fake mute and fake deafen are **off**.";
    const parts: string[] = [];
    if (fakeMute) parts.push("fake **mute** on");
    if (fakeDeafen) parts.push("fake **deafen** on");
    return `Enabled: ${parts.join(", ")}. Use Discord's mute/deafen buttons while in a voice channel.`;
}

export default definePlugin({
    name: PLUGIN_NAME,
    description: "Appear muted or deafened to others while you can still hear and speak.",
    authors: [{ name: "AdVmmE", id: 0n }],
    settings,

    start() {
        applyGatewayPatch();
    },

    stop() {
        removeGatewayPatch();
    },

    patches: [
        {
            find: "e.setSelfMute(n)",
            replacement: [
                {
                    match: /e\.setSelfMute\(n\),/g,
                    replace: `e.setSelfMute(Vencord.Settings.plugins.${PLUGIN_NAME}.fakeMute?false:n),`,
                },
                {
                    match: /e\.setSelfDeaf\(t\.deaf\)/g,
                    replace: `e.setSelfDeaf(Vencord.Settings.plugins.${PLUGIN_NAME}.fakeDeafen?false:t.deaf)`,
                },
            ],
        },
    ],

    commands: [
        {
            name: "fd",
            description: "Toggle fake deafen (or view status)",
            inputType: ApplicationCommandInputType.BUILT_IN_TEXT,
            execute(_args, ctx) {
                settings.store.fakeDeafen = !settings.store.fakeDeafen;
                refreshVoiceState();

                sendBotMessage(ctx.channel.id, {
                    content: `**FakeDeafen:** ${settings.store.fakeDeafen ? "fake deafen enabled" : "fake deafen disabled"}\n${statusText()}`,
                });
            },
        },
    ],
});
