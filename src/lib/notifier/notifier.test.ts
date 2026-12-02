import {newNotifierFactory, NotificationType} from "./notifier";
import {loadConfig} from "config";
import { notifyDiscordActivity } from 'lib/discord/notifyDiscord';
import notifyTwitter from 'lib/twitter/notifyTwitter';
import queue from "queue";
jest.mock('lib/discord');

jest.mock("lib/twitter/notifyTwitter", () => {
  return jest.fn();
});

jest.mock("lib/discord/notifyDiscord", () => ({
  notifyDiscordSale: jest.fn(),
  notifyDiscordActivity: jest.fn(),
}));

describe("notifier", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const nQueue = queue({
    autostart: true,
  })

  it("notify with discord client", async () => {
    const factory = await newNotifierFactory({
      ...(loadConfig()),
      discordBotToken: 'test-token-1',
    }, nQueue);

    const notifier = await factory.create('test');
    await notifier.notify(NotificationType.Sale, {});

    expect(notifyDiscordActivity).toHaveBeenCalledTimes(1);
    expect(notifyTwitter).toHaveBeenCalledTimes(0);
  });

  it("notify with twitter client", async () => {
    jest.unmock('lib/discord');
    const factory = await newNotifierFactory({
      ...(loadConfig()),
      twitter: {
        appKey: 'app-x',
        appSecret: 'app-secret-1',
        accessSecret: 'xx-1',
        accessToken: 'token',
      },
    }, nQueue);

    const notifier = await factory.create('test');
    await notifier.notify(NotificationType.Sale, {});

    expect(notifyDiscordActivity).toHaveBeenCalledTimes(0);
    expect(notifyTwitter).toHaveBeenCalledTimes(1);
  });
});
