# 4A-ISI-TP5 Front-end

Front-end of Pol-eat-heck, in plain HTML, CSS and JavaScript (no framework, no build step).

## Collaborators

- ABDEL NOUR Elie ([Elie-AbdelNour](https://github.com/Elie-AbdelNour))
- Peter ([PeterHackz](https://github.com/PeterHackz))

## Other repositories

- [4a-isi-projet-db](https://github.com/Elie-AbdelNour/4a-isi-projet-db)
- [4a-isi-projet-back](https://github.com/Elie-AbdelNour/4a-isi-projet-back)

## Pages

Everyone

- `index.html`: menus, products and closure days, add to cart when logged in
- `login.html`: log in, or create an account (the generated password is shown once)

Users

- `cart.html`: change quantities, pick a pickup date and place the order
- `account.html`: manage account, links to my orders and change password
- `orders.html`: my orders, cancel a pending one
- `password.html`: change password

Admins

- `admin-orders.html`: all orders, filter by date, mark as picked up / no show / cancelled
- `admin-products.html`: create, edit, delete products, set stock and availability
- `admin-menus.html`: create, edit, delete menus and the days they are available
- `admin-closures.html`: add or remove closure days
- `admin-users.html`: list users with their missed orders, block or unblock them

## Structure

```
css/style.css     one stylesheet for every page
js/api.js         fetch wrapper, every call to /api goes through it
js/common.js      header, cart in localStorage, small helpers (prices, dates, templates)
js/<page>.js      one script per page
```

```mermaid
flowchart LR
    PAGE[page.html] --> JS[js/page.js]
    JS --> COMMON[js/common.js]
    JS --> API[js/api.js]
    API -- fetch + cookie --> BACK[FastAPI /api]
    COMMON -- cart --> LS[(localStorage)]
```
