---
name: configure-application
description: "Set up a CustomDomain™ application for a product using the CustomDomain™ MCP tools: create one, say where its customers' domains point, and make a widget token to test the embed. Use when someone asks to create an application or change where customer domains point."
---

# Configure an application

Use the `customdomain` MCP server.

## Steps

1. **Pick the application.** Call `list-applications`. Use a test mode application while building. Call `create-application` only when the person asks for a new one.
2. **Say where domains point.** Call `get-connect-target` to read where the application's customer domains point. Change it with `set-connect-target` only after the person says yes, with `confirm` set to the application id. Say how many existing domains the change would move first.
3. **Test the embed.** Call `mint-widget-token`. Hand the token only to the person it is for and never write it into a file.

To get the embed steps and watch connections, use `connect-a-domain`.

## Rules

- Never ask a person to paste a key or token into the chat.
