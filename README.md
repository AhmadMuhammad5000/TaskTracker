# Task Tracker

Simple task app built with Expo and TypeScript.

## Features

- View task list
- Add new task
- Mark task complete/incomplete
- Delete task
- Filter tasks: All, Active, Completed
- Save tasks locally (AsyncStorage)

## Run the app

`` installing and running
npm install
npm start


## Project files

- `app/(tabs)/index.tsx` main task screen
- `services/tasks/taskService.ts` add/delete/toggle/filter logic
- `services/tasks/taskStorage.ts` AsyncStorage load/save
- `services/tasks/types.ts` task types

## Notes
- Empty task input is blocked.
- Tasks stay after app restart.

## If I had more time
- Add edit task feature
- Add unit tests for service functions
- Improve UI and accessibility
