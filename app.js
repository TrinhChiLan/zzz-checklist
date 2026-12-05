(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * Configuration
   * ------------------------------------------------------------------ */

  const DATA = Object.freeze({
    avatars: 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/avatars.json',
    locs: 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/locs.json',
    imageBase: 'https://enka.network',
    sourceName: 'Enka.Network'
  });

  const OWNED_KEY = 'zzz_owned_ids';
  const WANTED_KEY = 'zzz_wanted_ids';
  const MINDSCAPE_KEY = 'zzz_mindscape_levels';
  const SHOW_MINDSCAPE_KEY = 'zzz_mindscape_visible';
  const CACHE_KEY = 'zzz_roster_cache';
  const CACHE_VERSION = 2;
  const CACHE_TTL = 86400000;
  const FETCH_TIMEOUT = 12000;
  const IMAGE_TIMEOUT = 8000;
  const ID_RE = /^\d+$/;
  const ICON_RE = /^\/ui\/zzz\/[A-Za-z0-9_]+\.png$/;
  const MINDSCAPE_MIN = 0;
  const MINDSCAPE_MAX = 6;
  const RANKS = Object.freeze(['S', 'A']);
  // Canonical element keys used in data/storage; the UI shows ELEMENT_LABELS instead.
  const ELEMENTS = Object.freeze([
    { key: 'Physical', label: 'Physical' },
    { key: 'Fire', label: 'Fire' },
    { key: 'Ice', label: 'Ice' },
    { key: 'Elec', label: 'Electric' },
    { key: 'Ether', label: 'Ether' },
    { key: 'Wind', label: 'Wind' },
    { key: 'Lumen', label: 'Lumiflux' }
  ]);
  const ELEMENT_LABELS = Object.freeze(ELEMENTS.reduce(function (map, entry) {
    map[entry.key] = entry.label;
    return map;
  }, {}));
  const ELEMENT_BY_TOKEN = Object.freeze({
    physics: 'Physical',
    physical: 'Physical',
    fire: 'Fire',
    ice: 'Ice',
    elec: 'Elec',
    electric: 'Elec',
    ether: 'Ether',
    wind: 'Wind',
    lumen: 'Lumen',
    lumiflux: 'Lumen'
  });
  const HIDDEN_IDS = Object.freeze([]);
  const FONT_STACK = '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';
  const TAPE_ICON = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAYW0lEQVR42sWaeZxdVZXvv/uMd6pb85TKRCWphKRCSKhARiaBJEBCmAQEHi22ivBp5bW81ofagtqCbdvaNg74JIoiiIKIoNAEAiEDmStzKqlUpaqSGm9V3bp15zPs3X/cW0lA3/v37c9nfc499+xzzlr77L3Wb/3WFpzXlFJCCKGKp2EgCojzu/DhJj5yTjAYBCCbzfJ/bcEg/L+uf7gpIAUk/4aOGB9Vft68eQuWLVt2l2EZy5FUKZSGKqiqVOE+IQp6K6nQNAECPE+Sz+dwHAcATWhYtoWmaQBIpVC+xPdclFIIIbADAQzTRAgNKf1zw3NuWJTQBIZuxF3X3bW/df8LQogdfzWCE8rffNvNn53SMOWJ/r7+8sHBQXK5HEIIpJJoQjurvOd55HM5xpNJstk8rudSHi1hemMjs2bNYuq0qTQ2NlJWVoZhmgQti7zv0xZPMRqL0dvZwVDfGU4dPcrYcAzPdTBMC8OycB2n8E4p0XUdpRSVVZVMmTyFhskNmdGR0W89//zzT04MgphQ/tZbb72/trb25zt37hTxeNwzDEPTNO3saAFomkY2m2UskWB8PEl5WSkrlyzkmo+t4IoFTZTVzkSvmY4pFL4C2zAxdI3h0VEcx2XUCpEyLKTr4noeIwMDnD7ZTuvWzbRueZ9YXy+WbSN0Hc8tfClN0/B9H9u2ZXV1tbFi5QoS44lHf/v8b59QShU0mz179uxrrrlm++7duytGR0f9YDCo+76PEAKlFLquI32f+FiCoaEY06ZO4vZbVnPnrWtYcNFcCIUgmSQ7mKTfqgXfJWBb9JwZ5IcvvkZrRycoA6tmBleuvIw1l15A3ldYlolhWQihMXjmNNve/DNv//5FYn29hEtKyOfzCCHwfR9d1wFkXV2dWLFyhbP3wN4rd23btUMHuOGGGz6byWRuPH78uB8Oh/9aeSk509uPaWg89JlP8PP/fJx1H7+dusmVkM7iZbLguaisQ9qIYFsmA8MJHv7R82w/0EZmOElmdIzR9pMc6Rxh9ryZTKqNksu7eI6D6+QIR6PMX7KUS664klQiQVfbMWzbhqIexZkgxhPjsrKq0pw2dVqudV/rGxqghyKhZbFYTE3MuYmm6zqO49Ddc5qrVrTw9usb+PZ3HyPtCV54/X3e3tmFh4Zhm2iahi58hPSxTJ1n39tNLCuJDg5jLGjBXHcr4eXLcclx8nhnYfGqwrTUNB3XcUiMjlJWVcND3/oO/+NLX8GXEpTCtKyzU9lxHdF1qksF7MClQMQAgkB5LpcTEwYIIdB1jUwmRzI5zmNffpD/+fD9+Gj880/+xIvv7KH7xCns2iauvXwJP/77BdSENZSU6ALyjkvvWJLEnlb8SBRrcj3q5EnUspWYlSeZ01iJ5yuKSwspFaZpEolEQPm4rsP1n7iHyto6fvK1/43n5LBsGyefxzRNRuOjwpd+KVBiTHii4kIVShUeNp5MYWiKX//sCa5dey0qk+WRn2/kpfePYw3EKS+vRBs4ySv/5ySLp4X40h3N+FLgKYhaFiubpvJqKkPw+jX4wiCb8wh2neK+Cydx4dy55LI5RNGzhUJBek73cbqnG0eaTJ1cR0NNGcuuXY0nFU996R+xDIGu6/h+wd0qqT4cByZcVzAQYDyVIhy0ePbpb7No6SJkKsWx7lG2n4whjh1kfFoj1qrrESMDGJ09JMdHgYLyEo1EOsPNKxbiPvYF3kq4xHWDiy9fxNJL5lDfUEcuX4gVQhNomsZfNm1jy84jxEcGSPTH8CN1XHH5Ev5u7WJWrlrNYG8vL/zbE4RLIiSTSQzDmAgB4lwgo7Bgc46DrsGvnv42C5ddQn44jh0NMeYoRtq7cZQidO3VyL5e0sfbqJ/fxPWLpqGyDmYgRLSiFEuToGk88pmbeSAxjqskvmawbyBBOpPFMHSkAtM0+dPGrWzacRDLc1FnRjBtAy3WzTvvGtQ2VHP7ygBr77mHtn17OPje22fXw19HYqkAobKZLD/93qMsXN6CNxLHskxUzuGSpjpWNk/m11W1GK/+F6K0jNrFl/FkSynLli2AkX6O9wyz+dUjDPQNkHPy5PMeJSURpk6po2r+TAJTJ1Ni26TGU1iWSTI5TuuxDrTkOL2b3sefNAX7vs+hH9wHL/+Z7q5FqMvnojyX9Z9+gLY9u/FyaTzf+5ABAigujjG++o/3s/rW6/FG4uiGgQCUggAeP370Dq7/oI39m2HqgnncftNSqgIaf/jNezz77Eb2xlIkKsqgvBwqykgN52BvJyKzj5p0kvnNM7nloZuZ1TyDXDKH4/ko1ye+/wgYJoF1N8C2bdDcTL6mikU1BsqyycZH+djFzXyw6gZee+GXREtLP2yAoemk0mmWtDTzwAP34MTH0DWBECB9BQKE5xM2NO649iLuWHMJaBrtB3v44ve28N6pIcZbLsJsmU+grBRLE5SbGhqKge44sdNjDPYPMLi7lb33foN7H7mTm+5dh9IEc6bX0zo4hHXTelR5BfnDxzDHMtzx4L1cduVi3FSGprBJgwk3rL2Rv7z6Mvp5ENIAhOf7wrJMvvbIp4UZDID0AR0vlcOIWCB9VN4HpfCSWXTL4dipHI8+sYPD9RUYd15DUOlcbLqsrpXMKdeZEgZdCJyFVRw7HeStjigvzpxK/MARnv7WLwGNG+9azfobr6bEgr1JgXLTlF55CUtmTmXxvJlElM80S2BoNolMliWLFtB00UIGjx8468EMQBsbT7Fu9eW0LFkEOZffvbWLP+3oYNDVmFxbw8M3XMyCmWXInIcZseg8lePXvz/D6PUtjJeHmeI4fGuOzdrpESK2wJfgUZx7QjCvopTbF5TxYFeavys3OZjNsOFfn2f2RU00zp7KultuZE06i+972JaJK3TKpUNDoIBUHSkJB22G+0eorKhjSD+GUvKcAcGAzcdvug4Mk3/91ds8+fvNuKNDiGSO94wyWjsSvPHYKuqqgvT1pvjeU3s4sbiJAyUW1wZcfrQsSl3QYMyRjOYVoqB30T0rskohUSyYHuadO2zWy0vZtusoG3/7Fv/w7c8xNpzAtE2kbpHxfBptSaVl4SHwfJ+SSITNmz/gm9/5T5QULFh01QQ2QisaIKZNrWfnvg6e3dVNresTtCKEWi6juszg5OFD7OkYQwRCPPX0Vl6JjXC8JswyE56cU4HtWaSkT6ktCVqKaEASsSVBW6EJ0AToaIxkPMpDGt+9fiqR+XM4uOsoifg4gYCFJ31sfOaFdCpsE5cCiLMsi3w+z882PE8+51BeUUrzwhaEbp77Ar5UIDT29ydI9fWRbWuHNdehVZbjN9RidfUxv1ww0jXEu3vOEL7raoSUfG1umH/+9nTaB3Um1zssasry8bVxjnbY1Nf61Fa41Na4CFMRFBIBeLhc2hBm/twaDuzawXg8QXV9NWElmBUyMZQi7ykEkmAwgGGYPPndHzEwGCMSDuJ5PlLxoSkkNEDGhmgq0Uif7iVfU0UgFCKbzJL2JF+YYTJ9WilPP7WJ9sQYVkUFt9d55PsqeO+IxVc/NUwqL/nehhpyGUH/iMmRToucp7OsOc1jXxzgjT1hMnmNugqXuU2CGZMi7MJE+lBqwCRDx9QNLNskrOsoqejp6eWHP/4l23fsoywaxnVddKPgVJDnDEDTNbq8Ui6eN4kH71vHS91xksKitszivhULuXd+HXG9lA+Ox8mWaGBbLK8WvPKzchonu7R322zZH+CeGxLMmObQN2ZyzfIUJ3sCHG63efJHNby0sYxoCLp74ZN3KyqcDNXlUWbUlDNFFwTtAGPJFEfa2unvH2DvrlZ27T3MeDJJeTSCVOC6LpXl5fjSw/flhyOxNIKkfYuH7r6Ju0fHyKBTXRYmZEBnIk/OUCSVQjNtQgENMhbjYxrrr0qwozVMT49JT4NNKq8zEtepKTdo7wmwfGGS7QcifObOUR68K8ah4zZV1UG+/MQYV1+xiOa6CK4n2Ln7AP/xw58TG4mTzefQhCAUDBAtieBLiVKKcKSEprnz8fKZs07CKC5kkD5CemQ8l1BZBFNJ+rNpYnlBxoOysEcgEkDubSMzlsCYVcaGH3SRE4r1a+Kc7rXo7gvSetSioQaOnLSIWB74gp5Bgz9tLOP9XSGuWeKy7rqjdB7q51tfuQ1fKkDjrbe30ts/QGVFlEg4CELg+xKpCrlxLu8wY9YMNMMimxhFaOfigCFBdOYkmqeQUpBP53GVxDRNDFvDFi7SVTQvX8BrL77L6GtvsiO4jFumNpHL5ZnS4NLY4KCT4pPrVQGRZjUyGcHoiMW1lyfp6LQ51B4k53g89i+baJlTxepF5Qwl84SiJZSXReg8eYKhkA26jmnZBAMhDNPEsgLYtk1XRxunOtuZ2TSbypICIjUAHalETgHIiQQaWzeIxeI4rks0GsDyXBYuvYhZc6exb9thXphWyueXTKG61CKd9dA1DYUAVfD9pqkoL5dUVWaY25RCv1oDDH7yTCtvn0nzu6dvIxxwqE2cIanVccttNyGEz6nOk5w+00cqkyWVSBCL9ZPJ5dABQ9Mora6hcWYjCP3cFFLFU6kUwUCA2NAov/n96xzp7MX1BdVTG7ll1WVc2TKTe794F52ffpIzbxzgwcmVvHD/lUSDOum8A0XXppTAdQsYyjQMTMNmOOHy25d6OXUqzPM/uo1J9SX4GY/QJJtQYoBQsJTPP/wQnq+Qbg7Xc0inM4wNj5JLJznU0cuGl/9M586tZFNZ9IpoIe0FqloWL75lVsulDbplq2QyJf7lyX/nUNtx9FwWFR9m7PAxjhzqYv7CJprnz6R6ehUHX3qfgx90sCue5KIL6phaVUbIMAkYJgHDIGgGCRoWY0mXDb/azVe/8Q5T66v4wv2NTKq1kBkP3daIZXxGlUW1lSU4NoDjKaTQMTWdcCBAIBwlG4iy6VgPc5atpER3leZJEQwwsmfPnmcLcFoU8tJQwOT1VzYRS+ao0U3GXR1jzXqC40mSBw/Q232GxmkNLL9qCXUbqvn191/k7e//matfOciqVS1ctrCeymgI3ZcM94+wfctBjpzMUFNVy4P3LuKOtbMwDIGf9dFtneODGX64sZOgaTK1OsSFpRph1UnWKiftW5weHWMo6XCip4c339nEfevX8qlvfoU3n/kp6a7+8wKZAKELlFSMe4rqugZG3v8A/a5PIOIjOO2dhK/+GFW1tbieTzaTZca8WTz643+idfsBThzuo+vUCM8dHiKfcikpCZF30yQ0g4fuW8bnP3EJZlkUUjmU6xcyEEOjfTDJpvYRrruwls7BDMcHJti2PgQSTTPI5l1a20+gRsYIo9HZlSTnCLQipjYAkc86Ij2eJVASYdacC3n3ja3km2ZhV9WQ3bqFTLScWydXMmdGA2knj2EaZNJpbNvmuvVXce06H8fxSI+nSacdQhELoTS2nE5TFnQx0xl8YRRzDIEuQOY8Vs2vY0dHnOf2nWHBpEpKLQ3L0EEIHE8x7uQ5fGw/5pkM5UmLktooqWSWkViG6gKYUwZAPpthz8YdXHH3WhY3z2DktjX8ZcsunFgvkauu4MoFTdzcPIOs66MJgZSKkkgJsaEYmzZtJ572qKooZWnLhUTLQ2i+RySXxxlPcmjcpDPo0Bj2kZhoRQZXKDCV5Jvr5xC1NH6xq49AwEDXwJcKXbdIDPTgxQe4Z3Q+z5lnKCmtYDjtoRka+OexEoGwze53Xqd+djPNS6Zzw9qrWbpkPk46S1lNHeGARdZ1ixyOJBwOs33rTn7xm98xnEqhGWVIo4RN+07xubuvYnF9FEvoBGyduCPYOmLRWJNBlJYVcgQKcFv5CoTin266kPrKMD94p4Nk3qc0bJMf7uf00BF+lr6OgwM9WAvKqK6s5VR/G142A5Y4C6cxdFvlcgO89rNnSMY98m6ekrJKaqdPwzC0gossElCBYIATx0/yg59sIJVzCGc87IFBwp1tHNm+iz9uaqPSNLEMnZCuE9Akx7ImI2N5hPQLseIslVNg/2XW5d7lk3nmvotZ1TyJQD5LV/9RHkpews3Dc9iQ3coVS1sYTSXZ39pKOtaLXqBW0AqEhMSwAnR1vMvrP30ZHBNN88mlc/iqWAMoki+mYbB5+x5CZVWYvaN4M+ahrb8ZLl+JWRsldaYX15PYhkaJZSBQJKVg+4iAbAqlib+qXyglQWlcPL2CmtwIhpnm+twsvhdbw3fTW8mVZVl+xeV09/bR3dlOJjGKZpjnDBAIhNDQDY2dW37DG89tIzXqEigxoEisTgyZ9DxClVUYOUnu9CCapiEiUYx0mnQ4wgVGimgkDAqqggX+J6Qr9iUDZMZyaFKiECgFvi8RpoEeCdPa3s+dj/6C77/yPqdP9BPsdDlk9vFvg3/hxjUfI1JdxZGTXejpEYTvna2CaBNlI02IAqrwk3SNHWXzayfo2juEGdDRjAI+RymklLTMn0VqOEZ+yiT8w4eRymd4914atrzDfXeuJu+6aJqgKqSjlMQUihFfp3VUoLJpPKUQmkAvj9A/muE7GzbSM3iSSy+Zi99rMb67n/cY4Lq+nzNlVpS1d99OR0c3Z870IEb7UJqO4twiVgHTJWzmCyPj+YzHusjPX0jnwQGGTieZvXQyJVU2SgpyjkvTlAb+/uFP8cpgilQyi2EFuOj+T3Dvkgu5oGk6uVSGgGUQMgwEAqkUuvLZlrBZnvMwq4KMx1M88+pmDp/q4+F7L8f3LuSnL5cTlHEMcweJXB7LGuazX/pfBGybvUdPkO09hcgkCZWUELFdNWGALA1KtXRWkv0nNMqCHuM9HaQzY8xaOIM//2QL3W3TubBlFrVNJZRW2TjCY9V1y1k6Ns5YXmIKqI6GcZVGaixJ2DLxpKI6rBOyBb4wiNoG/ekULx/op/2/Wnllbyf7jw9wz7KZ/OnFDv7jmS34KoVwD5HzHXDifPrxh5jT0sKRA8c43t6OPdzBqGPQckGKmqhz9gv4yZymHrlmjDd3mZyORyhNDTF0/AjxqVMorbd56Y8vs7j7EmY0zqe6PkTN9HJClQZl1TZVQQthG+T9PL4CM2IQ0hUZV4LnYud8+mNxOrqPMjQ8yEvxcdKZLCKXIjQ6wIantkJGUtHQhKEbZDJ9+M4YhhHkFz/4MdvffpdctIJc9xFysQRlEY0Hrovx/BHtbCDzc45Q9eUeTz8wzKd+egEdvRru/j1UzJxP09J57Np+gh2HTtI/PoXwwUOUlgjqai+gvKwSO2qiB01MU0foguMa4EI2J0nlHNyMxMmlaD1+AN/Lkh9P4AwPERmTlMsgc+25BKqncUAHX0mMSB3p4cPY/gh+eoy2XTsQpkE271MVkTz1ydM0Thak9omzBriGLlQmqzF/psvrXz7Fhk0VbD7YidO2kdBVq7hh9VR2bGolavbjizB9fTsY6PoDpdFqauuaKS2rQVMFJkEJUWANcFHKIZdNMjjcTdVwN7nxBM1aA2ujV7Bi0jymmBVERAAlBI/k3+LVXBuV4aVUzrGZXn8Kyw4SsDN46ST1wVHuuOwMU+pz+JkSjEJCpgwgmczrg44KqnBeqJqox5fvHOTL6yCTexFhvoKxRse9ygXxF4RmogkL1xnH9SRCbERoAkGh4jLh5X1ZSA9UscZsGiCETtgYA3EClAPSAyRCCP4dxTekiyY2YVs+YOJ5DrYli7gD8ATkhHJFQCXz5jAwbgDZttPO5rbRxvVLJ3Xh5Q1EykfXCsVHVB4UmMGJuOMCGWxTFAmZiWK6KMr51epzAbBgiUSpMeR5V4UoMpBARAB4IAtH3QR8gUIgXYFSGobtcSp+gThxRmwDstq0adOsHe/v/MOrh2eeznuVumF4HkJHKoH0BVJqKKUh/aLIovgC6VEUUZSP/lZFodDfFyA1NKkjpAZSQ/nFozz3DqWKIotpKoXBMkzPVyqk//Fw8/jO3W3PAeiBQMBuSXSNHVCz2mSkef2C+n7bMpKe0JQqTAul/r+JpqTQlBKaUpohpU+p8cuD69Rz7/r/0HHg9TcnCt12bW2tMTg4mL9o+cfX3LSi8vur5rTPmF3ZSVhPw4fg1/mbFMSHSj3iQwjtb+zYmEChxZ4TkVSc/3Sh/sbOEkHGD9IxNo23jjcNvLYt9ejOd1/4xcQOAwFYgKiurjZjsVgeSqesWH3bTTMbjMsjtl8rldSVUhpF0lkpJT66z+K8QqE6zwh1/n9CKYVACQovVaJ4nYl7ipBGK/Y/a6NQWdcY7uiX2ze9teUP5I+ePH/HijiP3NKqq6sNLRZTg+AWt9uUAHbRSLMoRpEM0Iv3fXT1yvPEP0+8jxw/Kh+9T513npl4/te//nXt8ccflxOD9t8m4h3Je/1DpAAAAABJRU5ErkJggg==';

  const EXPORT = Object.freeze({
    width: 1080,
    scale: 2,
    inset: 20,
    pad: 40,
    gap: 16,
    card: 100,
    headerH: 120,
    sectionH: 44,
    footerH: 56,
    radius: 14
  });

  const SILHOUETTE = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 142 142">' +
    '<rect width="142" height="142" fill="#1d1d24"/>' +
    '<circle cx="71" cy="56" r="23" fill="#34343d"/>' +
    '<path d="M26 132c3-29 22-44 45-44s42 15 45 44z" fill="#34343d"/>' +
    '</svg>'
  );

  /* FALLBACK_ROSTER_START */
  const FALLBACK_ROSTER = {"generatedAt":"2026-12-04","roster":[{"id":"1011","name":"Anby","rank":"A","element":"Elec","role":"Stun","icon":"/ui/zzz/IconRoleCircle01.png"},{"id":"1021","name":"Nekomata","rank":"S","element":"Physical","role":"Attack","icon":"/ui/zzz/IconRoleCircle11.png"},{"id":"1031","name":"Nicole","rank":"A","element":"Ether","role":"Support","icon":"/ui/zzz/IconRoleCircle12.png"},{"id":"1041","name":"Soldier 11","rank":"S","element":"Fire","role":"Attack","icon":"/ui/zzz/IconRoleCircle05.png"},{"id":"1051","name":"Yidhari","rank":"S","element":"Ice","role":"Rupture","icon":"/ui/zzz/IconRoleCircle52.png"},{"id":"1061","name":"Corin","rank":"A","element":"Physical","role":"Attack","icon":"/ui/zzz/IconRoleCircle09.png"},{"id":"1071","name":"Caesar","rank":"S","element":"Physical","role":"Defense","icon":"/ui/zzz/IconRoleCircle25.png"},{"id":"1081","name":"Billy","rank":"A","element":"Physical","role":"Attack","icon":"/ui/zzz/IconRoleCircle10.png"},{"id":"1091","name":"Miyabi","rank":"S","element":"Ice","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle13.png"},{"id":"1101","name":"Koleda","rank":"S","element":"Fire","role":"Stun","icon":"/ui/zzz/IconRoleCircle14.png"},{"id":"1111","name":"Anton","rank":"A","element":"Elec","role":"Attack","icon":"/ui/zzz/IconRoleCircle15.png"},{"id":"1121","name":"Ben","rank":"A","element":"Fire","role":"Defense","icon":"/ui/zzz/IconRoleCircle16.png"},{"id":"1131","name":"Soukaku","rank":"A","element":"Ice","role":"Support","icon":"/ui/zzz/IconRoleCircle17.png"},{"id":"1141","name":"Lycaon","rank":"S","element":"Ice","role":"Stun","icon":"/ui/zzz/IconRoleCircle18.png"},{"id":"1151","name":"Lucy","rank":"A","element":"Fire","role":"Support","icon":"/ui/zzz/IconRoleCircle27.png"},{"id":"1161","name":"Lighter","rank":"S","element":"Fire","role":"Stun","icon":"/ui/zzz/IconRoleCircle26.png"},{"id":"1171","name":"Burnice","rank":"S","element":"Fire","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle32.png"},{"id":"1181","name":"Grace","rank":"S","element":"Elec","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle20.png"},{"id":"1191","name":"Ellen","rank":"S","element":"Ice","role":"Attack","icon":"/ui/zzz/IconRoleCircle21.png"},{"id":"1201","name":"Harumasa","rank":"S","element":"Elec","role":"Attack","icon":"/ui/zzz/IconRoleCircle35.png"},{"id":"1211","name":"Rina","rank":"S","element":"Elec","role":"Support","icon":"/ui/zzz/IconRoleCircle22.png"},{"id":"1221","name":"Yanagi","rank":"S","element":"Elec","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle31.png"},{"id":"1241","name":"Zhu Yuan","rank":"S","element":"Ether","role":"Attack","icon":"/ui/zzz/IconRoleCircle23.png"},{"id":"1251","name":"Qingyi","rank":"S","element":"Elec","role":"Stun","icon":"/ui/zzz/IconRoleCircle29.png"},{"id":"1261","name":"Jane","rank":"S","element":"Physical","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle24.png"},{"id":"1271","name":"Seth","rank":"A","element":"Elec","role":"Defense","icon":"/ui/zzz/IconRoleCircle30.png"},{"id":"1281","name":"Piper","rank":"A","element":"Physical","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle28.png"},{"id":"1291","name":"Hugo","rank":"S","element":"Ice","role":"Attack","icon":"/ui/zzz/IconRoleCircle42.png"},{"id":"1301","name":"Orphie & Magus","rank":"S","element":"Fire","role":"Attack","icon":"/ui/zzz/IconRoleCircle49.png"},{"id":"1311","name":"Astra Yao","rank":"S","element":"Ether","role":"Support","icon":"/ui/zzz/IconRoleCircle36.png"},{"id":"1321","name":"Evelyn","rank":"S","element":"Fire","role":"Attack","icon":"/ui/zzz/IconRoleCircle37.png"},{"id":"1331","name":"Vivian","rank":"S","element":"Ether","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle41.png"},{"id":"1341","name":"Zhao","rank":"S","element":"Ice","role":"Defense","icon":"/ui/zzz/IconRoleCircle56.png"},{"id":"1351","name":"Pulchra","rank":"A","element":"Physical","role":"Stun","icon":"/ui/zzz/IconRoleCircle38.png"},{"id":"1361","name":"Trigger","rank":"S","element":"Elec","role":"Stun","icon":"/ui/zzz/IconRoleCircle39.png"},{"id":"1371","name":"Yixuan","rank":"S","element":"Ether","role":"Rupture","icon":"/ui/zzz/IconRoleCircle44.png"},{"id":"1381","name":"Soldier 0 - Anby","rank":"S","element":"Elec","role":"Attack","icon":"/ui/zzz/IconRoleCircle40.png"},{"id":"1391","name":"Ju Fufu","rank":"S","element":"Fire","role":"Stun","icon":"/ui/zzz/IconRoleCircle43.png"},{"id":"1401","name":"Alice","rank":"S","element":"Physical","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle46.png"},{"id":"1411","name":"Yuzuha","rank":"S","element":"Physical","role":"Support","icon":"/ui/zzz/IconRoleCircle47.png"},{"id":"1421","name":"Pan Yinhu","rank":"A","element":"Physical","role":"Defense","icon":"/ui/zzz/IconRoleCircle45.png"},{"id":"1431","name":"Ye Shunguang","rank":"S","element":"Physical","role":"Attack","icon":"/ui/zzz/IconRoleCircle55.png"},{"id":"1441","name":"Manato","rank":"A","element":"Fire","role":"Rupture","icon":"/ui/zzz/IconRoleCircle51.png"},{"id":"1451","name":"Lucia","rank":"S","element":"Ether","role":"Support","icon":"/ui/zzz/IconRoleCircle50.png"},{"id":"1461","name":"Seed","rank":"S","element":"Elec","role":"Attack","icon":"/ui/zzz/IconRoleCircle48.png"},{"id":"1471","name":"Banyue","rank":"S","element":"Fire","role":"Rupture","icon":"/ui/zzz/IconRoleCircle53.png"},{"id":"1481","name":"Dialyn","rank":"S","element":"Physical","role":"Stun","icon":"/ui/zzz/IconRoleCircle54.png"},{"id":"1491","name":"Sunna","rank":"S","element":"Physical","role":"Support","icon":"/ui/zzz/IconRoleCircle58.png"},{"id":"1501","name":"Aria","rank":"S","element":"Ether","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle57.png"},{"id":"1511","name":"Nangong Yu","rank":"S","element":"Ether","role":"Stun","icon":"/ui/zzz/IconRoleCircle59.png"},{"id":"1521","name":"Cissia","rank":"S","element":"Elec","role":"Attack","icon":"/ui/zzz/IconRoleCircle60.png"},{"id":"1531","name":"Starlight - Billy","rank":"S","element":"Physical","role":"Rupture","icon":"/ui/zzz/IconRoleCircle62.png"},{"id":"1541","name":"Promeia","rank":"S","element":"Ice","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle61.png"},{"id":"1551","name":"Pyrois","rank":"S","element":"Ether","role":"Attack","icon":"/ui/zzz/IconRoleCircle63.png"},{"id":"1561","name":"Velina","rank":"S","element":"Wind","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle64.png"},{"id":"1571","name":"Norma","rank":"S","element":"Fire","role":"Stun","icon":"/ui/zzz/IconRoleCircle65.png"},{"id":"1581","name":"Remielle","rank":"S","element":"Lumen","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle67.png"},{"id":"1591","name":"Sigrid","rank":"S","element":"Ice","role":"Attack","icon":"/ui/zzz/IconRoleCircle66.png"},{"id":"1601","name":"Sunbringer","rank":"S","element":"Fire","role":"Armorer","icon":"/ui/zzz/IconRoleCircle1601.png"},{"id":"1611","name":"Claret","rank":"S","element":"Elec","role":"Armorer","icon":"/ui/zzz/IconRoleCircle1611.png"},{"id":"1621","name":"Roxy","rank":"S","element":"Wind","role":"Stun","icon":"/ui/zzz/IconRoleCircle68.png"},{"id":"1631","name":"Severian","rank":"S","element":"Wind","role":"Attack","icon":"/ui/zzz/IconRoleCircle1631.png"},{"id":"1641","name":"Phoenix","rank":"S","element":"Fire","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle1641.png"},{"id":"1651","name":"Kafka","rank":"S","element":"Elec","role":"Anomaly","icon":"/ui/zzz/IconRoleCircle1651.png"},{"id":"1661","name":"Robin","rank":"S","element":"Ether","role":"Defense","icon":"/ui/zzz/IconRoleCircle1661.png"}]};
  /* FALLBACK_ROSTER_END */

  /* ------------------------------------------------------------------ *
   * State
   * ------------------------------------------------------------------ */

  const state = {
    roster: [],
    byId: new Map(),
    groups: { S: [], A: [] },
    owned: new Set(),
    wanted: new Set(),
    mindscape: new Map(),
    showMindscape: false,
    tapeImage: null,
    tapeImagePromise: null,
    filters: { rank: 'all', role: 'all', element: 'all', status: 'all' },
    dataSource: 'loading',
    dataTs: 0,
    stale: false,
    loading: false,
    exporting: false,
    storageWarned: false,
    imagePromises: new Map(),
    resolvedImages: new Map(),
    grayCache: new Map()
  };

  const els = {};
  let toastTimer = 0;
  let liveTimer = 0;
  let lastLive = '';
  let suppressClickId = '';
  let suppressClickUntil = 0;

  /* ------------------------------------------------------------------ *
   * Small helpers
   * ------------------------------------------------------------------ */

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $all(selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  }

  function numericCompare(a, b) {
    return Number(a) - Number(b);
  }

  function formatNumber(value) {
    return Number(value).toLocaleString('en-US');
  }

  function percent(part, total) {
    return total > 0 ? Math.round((part / total) * 100) : 0;
  }

  function setText(selector, text) {
    const el = $(selector);
    if (el) el.textContent = text;
  }

  function timeAgo(ts) {
    if (!ts) return 'unknown';
    const diff = Math.max(0, Date.now() - ts);
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return minutes + ' min ago';
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + ' h ago';
    return formatDate(ts);
  }

  function formatDate(ts) {
    if (!ts) return 'unknown';
    try {
      return new Date(ts).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (error) {
      return new Date(ts).toDateString();
    }
  }

  function toast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('is-visible');
    }, 3200);
  }

  function announce(message) {
    if (!els.live || message === lastLive) return;
    lastLive = message;
    window.clearTimeout(liveTimer);
    liveTimer = window.setTimeout(function () {
      if (els.live) els.live.textContent = message;
    }, 250);
  }

  function warnStorage(kind) {
    if (state.storageWarned) return;
    state.storageWarned = true;
    console.warn('localStorage ' + kind + ' failed; continuing in memory.');
    toast('Local storage is unavailable — progress will not be saved.');
  }

  function mindscapeLevel(id) {
    const level = state.mindscape.get(id);
    return typeof level === 'number' ? level : 0;
  }

  function ensureTapeImage() {
    if (state.tapeImagePromise) return state.tapeImagePromise;
    state.tapeImagePromise = new Promise(function (resolve) {
      const img = new Image();
      img.onload = function () {
        state.tapeImage = img;
        resolve(img);
      };
      img.onerror = function () {
        resolve(null);
      };
      img.src = TAPE_ICON;
    });
    return state.tapeImagePromise;
  }

  /* ------------------------------------------------------------------ *
   * Storage
   * ------------------------------------------------------------------ */

  function readStoredOwned() {
    try {
      const raw = window.localStorage.getItem(OWNED_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return new Set();
      return new Set(parsed.filter(function (id) {
        return typeof id === 'string' && ID_RE.test(id);
      }));
    } catch (error) {
      warnStorage('read');
      return new Set();
    }
  }

  function saveOwned() {
    try {
      const ids = Array.from(state.owned).sort(numericCompare);
      window.localStorage.setItem(OWNED_KEY, JSON.stringify(ids));
      return true;
    } catch (error) {
      warnStorage('write');
      return false;
    }
  }

  function readStoredWanted() {
    try {
      const raw = window.localStorage.getItem(WANTED_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return new Set();
      return new Set(parsed.filter(function (id) {
        return typeof id === 'string' && ID_RE.test(id);
      }));
    } catch (error) {
      warnStorage('read');
      return new Set();
    }
  }

  function saveWanted() {
    try {
      const ids = Array.from(state.wanted).sort(numericCompare);
      window.localStorage.setItem(WANTED_KEY, JSON.stringify(ids));
      return true;
    } catch (error) {
      warnStorage('write');
      return false;
    }
  }

  function readStoredMindscape() {
    const levels = new Map();
    try {
      const raw = window.localStorage.getItem(MINDSCAPE_KEY);
      if (!raw) return levels;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return levels;
      Object.keys(parsed).forEach(function (id) {
        if (!ID_RE.test(id)) return;
        const level = parsed[id];
        if (typeof level === 'number' && Number.isInteger(level) &&
          level >= MINDSCAPE_MIN && level <= MINDSCAPE_MAX) {
          levels.set(id, level);
        }
      });
      return levels;
    } catch (error) {
      warnStorage('read');
      return new Map();
    }
  }

  function saveMindscape() {
    try {
      const levels = {};
      Array.from(state.mindscape.keys()).sort(numericCompare).forEach(function (id) {
        levels[id] = state.mindscape.get(id);
      });
      window.localStorage.setItem(MINDSCAPE_KEY, JSON.stringify(levels));
      return true;
    } catch (error) {
      warnStorage('write');
      return false;
    }
  }

  function readStoredShowMindscape() {
    try {
      return window.localStorage.getItem(SHOW_MINDSCAPE_KEY) === '1';
    } catch (error) {
      warnStorage('read');
      return false;
    }
  }

  function saveShowMindscape() {
    try {
      window.localStorage.setItem(SHOW_MINDSCAPE_KEY, state.showMindscape ? '1' : '0');
      return true;
    } catch (error) {
      warnStorage('write');
      return false;
    }
  }

  function readCache() {
    try {
      const raw = window.localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.v !== CACHE_VERSION || typeof parsed.ts !== 'number' || !Array.isArray(parsed.roster)) {
        return null;
      }
      const roster = parsed.roster.map(sanitizeAgent).filter(Boolean);
      if (roster.length < 10) return null;
      return { ts: parsed.ts, roster: roster };
    } catch (error) {
      return null;
    }
  }

  function saveCache(roster) {
    try {
      window.localStorage.setItem(CACHE_KEY, JSON.stringify({
        v: CACHE_VERSION,
        ts: Date.now(),
        roster: roster
      }));
    } catch (error) {
      /* A full or blocked cache is not fatal; the app still works live. */
    }
  }

  /* ------------------------------------------------------------------ *
   * Data loading
   * ------------------------------------------------------------------ */

  function sanitizeAgent(agent) {
    if (!agent || typeof agent !== 'object') return null;
    const id = typeof agent.id === 'string' ? agent.id : '';
    if (!ID_RE.test(id)) return null;
    if (typeof agent.name !== 'string' || !agent.name.trim()) return null;
    if (agent.rank !== 'S' && agent.rank !== 'A') return null;
    if (typeof agent.icon !== 'string' || !ICON_RE.test(agent.icon)) return null;
    return {
      id: id,
      name: agent.name.trim().slice(0, 80),
      rank: agent.rank,
      element: ELEMENT_LABELS[agent.element] ? agent.element : 'Unknown',
      role: typeof agent.role === 'string' && agent.role ? agent.role.slice(0, 40) : 'Unknown',
      icon: agent.icon
    };
  }

  function normalizeRoster(avatars, locs) {
    if (!avatars || typeof avatars !== 'object') {
      throw new Error('Invalid avatar data');
    }
    const en = locs && typeof locs === 'object' && locs.en && typeof locs.en === 'object' ? locs.en : {};
    const roster = [];

    Object.keys(avatars).forEach(function (id) {
      if (!ID_RE.test(id) || HIDDEN_IDS.indexOf(id) >= 0) return;
      const avatar = avatars[id];
      if (!avatar || typeof avatar !== 'object') return;
      if (typeof avatar.CircleIcon !== 'string' || !ICON_RE.test(avatar.CircleIcon)) return;

      const rawName = typeof avatar.Name === 'string' ? en[avatar.Name] : '';
      const name = typeof rawName === 'string' && rawName.trim() ? rawName.trim() : 'Agent ' + id;

      let element = 'Unknown';
      if (Array.isArray(avatar.ElementTypes)) {
        avatar.ElementTypes.forEach(function (token) {
          const key = typeof token === 'string' ? ELEMENT_BY_TOKEN[token.toLowerCase()] : '';
          if (key) element = key;
        });
      }

      roster.push({
        id: id,
        name: name.slice(0, 80),
        rank: avatar.Rarity === 4 ? 'S' : 'A',
        element: element,
        role: typeof avatar.ProfessionType === 'string' && avatar.ProfessionType
          ? avatar.ProfessionType.slice(0, 40)
          : 'Unknown',
        icon: avatar.CircleIcon
      });
    });

    roster.sort(function (a, b) {
      return numericCompare(a.id, b.id);
    });
    return roster;
  }

  function fallbackRoster() {
    const list = Array.isArray(FALLBACK_ROSTER.roster) ? FALLBACK_ROSTER.roster : [];
    return list.map(sanitizeAgent).filter(Boolean).sort(function (a, b) {
      return numericCompare(a.id, b.id);
    });
  }

  async function fetchRoster() {
    const controller = new AbortController();
    const timer = window.setTimeout(function () {
      controller.abort();
    }, FETCH_TIMEOUT);

    try {
      const responses = await Promise.all([
        fetch(DATA.avatars, { signal: controller.signal, cache: 'no-cache' }),
        fetch(DATA.locs, { signal: controller.signal, cache: 'no-cache' })
      ]);
      const avatarRes = responses[0];
      const locRes = responses[1];
      if (!avatarRes.ok || !locRes.ok) {
        throw new Error('Roster request failed (' + avatarRes.status + '/' + locRes.status + ')');
      }
      const payloads = await Promise.all([avatarRes.json(), locRes.json()]);
      const roster = normalizeRoster(payloads[0], payloads[1]);
      if (roster.length < 10) throw new Error('Roster data was incomplete');
      return roster;
    } finally {
      window.clearTimeout(timer);
    }
  }

  function applyRoster(roster, source, ts) {
    state.roster = roster;
    state.dataSource = source;
    state.dataTs = typeof ts === 'number' ? ts : Date.now();
    state.stale = false;
    state.byId = new Map(roster.map(function (agent) { return [agent.id, agent]; }));
    state.groups = { S: [], A: [] };
    roster.forEach(function (agent) {
      state.groups[agent.rank].push(agent);
    });

    pruneState();

    if (state.filters.element !== 'all' && !roster.some(function (agent) {
      return agent.element === state.filters.element;
    })) {
      setElementFilter('all', true);
    }

    if (state.filters.role !== 'all' && !roster.some(function (agent) {
      return agent.role === state.filters.role;
    })) {
      setRoleFilter('all', true);
    }

    updateFilterCounts();
    renderRoster();
    refreshUi();
    updateDataStatus();
  }

  function pruneState() {
    if (!state.byId.size) return;
    let ownedChanged = false;
    let wantedChanged = false;
    let mindscapeChanged = false;

    Array.from(state.owned).forEach(function (id) {
      if (!state.byId.has(id)) {
        state.owned.delete(id);
        ownedChanged = true;
      }
    });

    Array.from(state.wanted).forEach(function (id) {
      if (!state.byId.has(id)) {
        state.wanted.delete(id);
        wantedChanged = true;
      }
    });

    Array.from(state.mindscape.keys()).forEach(function (id) {
      if (!state.byId.has(id) || !state.owned.has(id)) {
        state.mindscape.delete(id);
        mindscapeChanged = true;
      }
    });

    if (ownedChanged) saveOwned();
    if (wantedChanged) saveWanted();
    if (mindscapeChanged) saveMindscape();
  }

  async function refreshRoster(options) {
    const opts = options || {};
    if (state.loading) return;
    state.loading = true;
    setRefreshBusy(true);
    if (!state.roster.length) renderSkeleton();

    try {
      const roster = await fetchRoster();
      applyRoster(roster, 'network', Date.now());
      saveCache(roster);
      updateDataStatus();
      if (!opts.silent) toast('Roster refreshed — ' + roster.length + ' agents.');
    } catch (error) {
      console.warn('Could not load the roster:', error);
      if (state.roster.length) {
        state.stale = true;
        updateDataStatus(state.dataSource === 'fallback'
          ? 'Offline snapshot — refresh failed · dated ' + formatDate(state.dataTs)
          : 'Could not refresh — using saved data.');
        if (!opts.silent) toast('Could not refresh the roster. Using saved data.');
      } else {
        const fallback = fallbackRoster();
        if (fallback.length) {
          applyRoster(fallback, 'fallback', Date.parse(FALLBACK_ROSTER.generatedAt + 'T12:00:00Z') || Date.now());
          toast('Network unavailable — showing the offline snapshot.');
        } else {
          renderFatalError(error);
        }
      }
    } finally {
      state.loading = false;
      setRefreshBusy(false);
    }
  }

  async function initRoster() {
    const cached = readCache();
    if (cached) {
      applyRoster(cached.roster, 'cache', cached.ts);
      if (Date.now() - cached.ts >= CACHE_TTL) {
        void refreshRoster({ silent: true });
      }
      return;
    }

    renderSkeleton();
    await refreshRoster({ silent: true });
  }

  /* ------------------------------------------------------------------ *
   * Rendering
   * ------------------------------------------------------------------ */

  function renderSkeleton() {
    els.panel.setAttribute('aria-busy', 'true');
    els.status.hidden = false;
    els.status.textContent = 'Loading roster…';
    els.empty.hidden = true;

    const grid = document.createElement('div');
    grid.className = 'skeleton-grid';
    grid.setAttribute('aria-hidden', 'true');
    for (let index = 0; index < 12; index += 1) {
      const card = document.createElement('div');
      card.className = 'skeleton-card';
      grid.append(card);
    }
    els.sections.replaceChildren(grid);
  }

  function renderRoster() {
    els.panel.setAttribute('aria-busy', 'false');
    els.status.hidden = true;

    const fragment = document.createDocumentFragment();
    RANKS.forEach(function (rank) {
      const agents = state.groups[rank];
      if (!agents.length) return;

      const section = document.createElement('section');
      section.className = 'rank-section';
      section.dataset.rank = rank;
      const headingId = 'rank-' + rank.toLowerCase() + '-title';
      section.setAttribute('aria-labelledby', headingId);

      const heading = document.createElement('div');
      heading.className = 'rank-heading';

      const h2 = document.createElement('h2');
      h2.id = headingId;
      const dot = document.createElement('span');
      dot.className = 'rank-dot';
      dot.setAttribute('aria-hidden', 'true');
      const title = document.createElement('span');
      title.textContent = rank + '-Rank';
      h2.append(dot, title);

      const count = document.createElement('span');
      count.className = 'rank-count';
      count.textContent = String(agents.length);

      heading.append(h2, count);

      const grid = document.createElement('div');
      grid.className = 'roster-grid';
      grid.dataset.rankGrid = rank;
      agents.forEach(function (agent) {
        grid.append(createCard(agent));
      });

      section.append(heading, grid);
      fragment.append(section);
    });

    els.sections.replaceChildren(fragment);
    els.empty.hidden = state.roster.length > 0;
  }

  function createCard(agent) {
    const wrap = document.createElement('div');
    wrap.className = 'agent-card-wrap';
    wrap.dataset.id = agent.id;
    wrap.dataset.rank = agent.rank;
    wrap.dataset.element = agent.element;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'agent-card';
    card.dataset.id = agent.id;
    card.dataset.rank = agent.rank;
    card.dataset.element = agent.element;

    const img = document.createElement('img');
    img.className = 'agent-portrait';
    img.src = DATA.imageBase + agent.icon;
    img.alt = '';
    img.width = 142;
    img.height = 142;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', handleImageError, { once: true });

    const name = document.createElement('span');
    name.className = 'agent-name';
    name.textContent = agent.name;

    const mindscapeBadge = document.createElement('span');
    mindscapeBadge.className = 'mindscape-badge';
    mindscapeBadge.setAttribute('aria-hidden', 'true');

    const wantBadge = document.createElement('span');
    wantBadge.className = 'want-badge';
    wantBadge.setAttribute('aria-hidden', 'true');

    const tape = document.createElement('img');
    tape.className = 'tape-icon';
    tape.src = TAPE_ICON;
    tape.alt = '';
    tape.width = 16;
    tape.height = 16;
    tape.decoding = 'async';
    tape.draggable = false;
    tape.addEventListener('error', function () {
      tape.hidden = true;
    }, { once: true });

    const wantText = document.createElement('span');
    wantText.textContent = 'WANT';
    wantBadge.append(tape, wantText);

    card.append(img, name, mindscapeBadge, wantBadge);
    wrap.append(card, createStepper(agent));
    updateCardState(wrap, agent.id);
    return wrap;
  }

  function createStepper(agent) {
    const stepper = document.createElement('div');
    stepper.className = 'mindscape-stepper';
    stepper.setAttribute('role', 'group');
    stepper.setAttribute('aria-label', 'Mindscape Cinema for ' + agent.name);

    const increase = document.createElement('button');
    increase.type = 'button';
    increase.className = 'ms-btn';
    increase.dataset.mindscapeDelta = '1';
    increase.textContent = '+';
    increase.setAttribute('aria-label', 'Increase Mindscape Cinema for ' + agent.name);

    const value = document.createElement('span');
    value.className = 'ms-value';
    value.setAttribute('aria-hidden', 'true');

    const decrease = document.createElement('button');
    decrease.type = 'button';
    decrease.className = 'ms-btn';
    decrease.dataset.mindscapeDelta = '-1';
    decrease.textContent = '−';
    decrease.setAttribute('aria-label', 'Decrease Mindscape Cinema for ' + agent.name);

    stepper.append(increase, value, decrease);
    return stepper;
  }

  function cardLabel(agent, owned, wanted, level, showMindscape) {
    let text = agent.name + ', ' + agent.rank + '-Rank, ' + elementLabel(agent.element) + ', ' + agent.role +
      ', ' + (owned ? 'owned' : 'not owned');
    if (owned && showMindscape) text += ', Mindscape Cinema ' + level;
    if (wanted) text += ', WANT';
    return text;
  }

  function cardTitle(agent, owned, wanted, level, showMindscape) {
    let text = agent.name + ' · ' + agent.rank + '-Rank · ' + elementLabel(agent.element) + ' · ' + agent.role +
      (owned ? ' · Owned' : ' · Not owned');
    if (owned && showMindscape) text += ' · M' + level;
    if (wanted) text += ' · WANT';
    return text;
  }

  function elementLabel(key) {
    return ELEMENT_LABELS[key] || 'Unknown';
  }

  function handleImageError(event) {
    const img = event.currentTarget;
    if (!img || img.dataset.fallback === '1') return;
    img.dataset.fallback = '1';
    img.classList.add('is-missing');
    img.src = SILHOUETTE;
  }

  function updateCardState(wrap, id) {
    if (!wrap) return;
    const agent = state.byId.get(id || wrap.dataset.id);
    if (!agent) return;
    const card = $('.agent-card', wrap);
    if (!card) return;

    const owned = state.owned.has(agent.id);
    const wanted = state.wanted.has(agent.id);
    const level = owned ? mindscapeLevel(agent.id) : 0;
    const showMindscape = state.showMindscape;

    wrap.classList.toggle('is-owned', owned);
    wrap.classList.toggle('is-wanted', wanted);
    card.classList.toggle('is-owned', owned);
    card.classList.toggle('is-wanted', wanted);
    card.setAttribute('aria-pressed', String(owned));
    card.setAttribute('aria-label', cardLabel(agent, owned, wanted, level, showMindscape));
    card.title = cardTitle(agent, owned, wanted, level, showMindscape);

    const mindscapeBadge = $('.mindscape-badge', wrap);
    if (mindscapeBadge) {
      mindscapeBadge.hidden = !owned || !showMindscape;
      mindscapeBadge.textContent = 'M' + level;
    }

    const wantBadge = $('.want-badge', wrap);
    if (wantBadge) wantBadge.hidden = !wanted;

    const stepper = $('.mindscape-stepper', wrap);
    if (stepper) {
      stepper.hidden = !owned || !showMindscape;
      const value = $('.ms-value', stepper);
      const decrease = $('[data-mindscape-delta="-1"]', stepper);
      const increase = $('[data-mindscape-delta="1"]', stepper);
      if (value) value.textContent = 'M' + level;
      if (decrease) decrease.disabled = level <= MINDSCAPE_MIN;
      if (increase) increase.disabled = level >= MINDSCAPE_MAX;
    }
  }

  function refreshAllCards() {
    $all('.agent-card-wrap', els.sections).forEach(function (wrap) {
      updateCardState(wrap, wrap.dataset.id);
    });
  }

  function syncMindscapeToggle() {
    if (!els.toggleMindscape) return;
    els.toggleMindscape.setAttribute('aria-pressed', String(state.showMindscape));
    els.toggleMindscape.title = state.showMindscape
      ? 'Hide Mindscape levels'
      : 'Show Mindscape levels';
  }

  function toggleMindscapeVisible() {
    state.showMindscape = !state.showMindscape;
    saveShowMindscape();
    syncMindscapeToggle();
    refreshAllCards();
    announce(state.showMindscape ? 'Mindscape levels shown.' : 'Mindscape levels hidden.');
  }

  function updateFilterCounts() {
    const total = state.roster.length;
    setText('[data-count="all"]', String(total));
    setText('[data-count="S"]', String(state.groups.S.length));
    setText('[data-count="A"]', String(state.groups.A.length));

    $all('[data-element-count]').forEach(function (el) {
      const element = el.getAttribute('data-element-count');
      const count = state.roster.filter(function (agent) {
        return agent.element === element;
      }).length;
      el.textContent = String(count);
    });

    $all('[data-class-count]').forEach(function (el) {
      const role = el.getAttribute('data-class-count');
      const count = state.roster.filter(function (agent) {
        return agent.role === role;
      }).length;
      el.textContent = String(count);
    });

    updateStatusCounts();
  }

  function updateStatusCounts() {
    const total = state.roster.length;
    let selected = 0;
    let wanted = 0;

    state.owned.forEach(function (id) {
      if (state.byId.has(id)) selected += 1;
    });
    state.wanted.forEach(function (id) {
      if (state.byId.has(id)) wanted += 1;
    });

    setText('[data-status-count="all"]', String(total));
    setText('[data-status-count="selected"]', String(selected));
    setText('[data-status-count="wanted"]', String(wanted));
    setText('[data-status-count="unowned"]', String(Math.max(0, total - selected)));
  }

  function updateCounts() {
    const total = state.roster.length;
    let owned = 0;
    let wanted = 0;
    state.owned.forEach(function (id) {
      if (state.byId.has(id)) owned += 1;
    });
    state.wanted.forEach(function (id) {
      if (state.byId.has(id)) wanted += 1;
    });
    const percentage = percent(owned, total);

    els.ownedCount.textContent = total ? formatNumber(owned) + ' / ' + formatNumber(total) : '— / —';
    els.ownedPercent.textContent = total ? percentage + '%' : '—';
    els.progress.setAttribute('aria-valuemax', String(total));
    els.progress.setAttribute('aria-valuenow', String(owned));
    els.progress.setAttribute('aria-valuetext', owned + ' of ' + total + ' agents owned');
    els.progressFill.style.width = (total ? percentage : 0) + '%';

    els.selectAll.disabled = total === 0 || owned === total;
    els.clearAll.disabled = owned === 0 && wanted === 0;
    els.savePng.disabled = total === 0 || state.exporting;

    announce('Owned ' + owned + ' of ' + total + ' agents, ' + percentage + ' percent.');
    return { owned: owned, wanted: wanted, total: total, percentage: percentage };
  }

  function isFilterActive() {
    return state.filters.rank !== 'all' ||
      state.filters.role !== 'all' ||
      state.filters.element !== 'all' ||
      state.filters.status !== 'all';
  }

  function agentMatches(agent) {
    if (state.filters.rank !== 'all' && agent.rank !== state.filters.rank) return false;
    if (state.filters.role !== 'all' && agent.role !== state.filters.role) return false;
    if (state.filters.element !== 'all' && agent.element !== state.filters.element) return false;
    if (state.filters.status === 'selected' && !state.owned.has(agent.id)) return false;
    if (state.filters.status === 'wanted' && !state.wanted.has(agent.id)) return false;
    if (state.filters.status === 'unowned' && state.owned.has(agent.id)) return false;
    return true;
  }

  function applyFilters() {
    const counts = { S: 0, A: 0 };
    let visibleTotal = 0;

    $all('.agent-card-wrap', els.sections).forEach(function (wrap) {
      const agent = state.byId.get(wrap.dataset.id);
      const visible = Boolean(agent) && agentMatches(agent);
      wrap.hidden = !visible;
      if (visible) {
        visibleTotal += 1;
        counts[agent.rank] += 1;
      }
    });

    RANKS.forEach(function (rank) {
      const section = $('.rank-section[data-rank="' + rank + '"]', els.sections);
      if (!section) return;
      section.hidden = counts[rank] === 0;
      const countEl = $('.rank-count', section);
      if (countEl) {
        countEl.textContent = isFilterActive()
          ? counts[rank] + ' / ' + state.groups[rank].length
          : String(state.groups[rank].length);
      }
    });

    const hasRoster = state.roster.length > 0;
    els.empty.hidden = !hasRoster || visibleTotal > 0;
    els.showing.hidden = !hasRoster || !isFilterActive();
    if (!els.showing.hidden) {
      els.showing.textContent = 'Showing ' + visibleTotal + ' of ' + state.roster.length + ' agents';
    }
    els.clearFilters.hidden = !isFilterActive();

    updateStatusCounts();
    const stats = updateCounts();
    if (isFilterActive() && stats.total > 0) {
      announce('Showing ' + visibleTotal + ' of ' + stats.total + ' agents. ' + stats.owned + ' owned.');
    }
  }

  function refreshUi() {
    applyFilters();
  }

  /* ------------------------------------------------------------------ *
   * Progress changes
   * ------------------------------------------------------------------ */

  function toggleOwned(id) {
    if (!state.byId.has(id)) return;
    if (state.owned.has(id)) {
      state.owned.delete(id);
      if (state.mindscape.delete(id)) saveMindscape();
    } else {
      state.owned.add(id);
    }
    saveOwned();
    const wrap = $('.agent-card-wrap[data-id="' + id + '"]', els.sections);
    if (wrap) updateCardState(wrap, id);
    applyFilters();
  }

  function toggleWanted(id) {
    const agent = state.byId.get(id);
    if (!agent) return;
    const wanted = !state.wanted.has(id);
    if (wanted) state.wanted.add(id);
    else state.wanted.delete(id);
    saveWanted();
    const wrap = $('.agent-card-wrap[data-id="' + id + '"]', els.sections);
    if (wrap) updateCardState(wrap, id);
    applyFilters();
    const message = wanted ? agent.name + ' marked as Wanted.' : agent.name + ' no longer marked as Wanted.';
    toast(message);
    announce(message);
  }

  function adjustMindscape(id, delta) {
    if (!state.owned.has(id) || !state.byId.has(id)) return;
    const current = mindscapeLevel(id);
    const next = Math.max(MINDSCAPE_MIN, Math.min(MINDSCAPE_MAX, current + delta));
    if (next === current) return;
    if (next === MINDSCAPE_MIN) state.mindscape.delete(id);
    else state.mindscape.set(id, next);
    saveMindscape();
    const wrap = $('.agent-card-wrap[data-id="' + id + '"]', els.sections);
    if (wrap) updateCardState(wrap, id);
    announce(state.byId.get(id).name + ' Mindscape Cinema M' + next + '.');
  }

  function selectAllOwned() {
    if (!state.roster.length) return;
    state.owned = new Set(state.roster.map(function (agent) { return agent.id; }));
    saveOwned();
    refreshAllCards();
    applyFilters();
    toast('Selected all ' + state.roster.length + ' agents.');
  }

  function clearChecklist() {
    state.owned = new Set();
    state.wanted = new Set();
    state.mindscape = new Map();
    saveOwned();
    saveWanted();
    saveMindscape();
    refreshAllCards();
    applyFilters();
    toast('Checklist cleared.');
  }

  function openClearDialog() {
    const owned = state.owned.size;
    const wanted = state.wanted.size;
    if (owned === 0 && wanted === 0) return;

    const parts = [];
    if (owned) parts.push(owned + ' selected agent' + (owned === 1 ? '' : 's'));
    if (wanted) parts.push(wanted + ' WANT mark' + (wanted === 1 ? '' : 's'));
    els.clearCopy.textContent = 'This removes ' + parts.join(' and ') +
      (owned ? ', including all Mindscape levels,' : '') +
      ' from this browser. This can’t be undone.';

    if (typeof els.clearDialog.showModal === 'function') {
      els.clearDialog.returnValue = '';
      els.clearDialog.showModal();
    } else if (window.confirm('Clear the entire checklist? This can’t be undone.')) {
      clearChecklist();
    }
  }

  /* ------------------------------------------------------------------ *
   * Filters
   * ------------------------------------------------------------------ */

  function setRankFilter(rank, silent) {
    state.filters.rank = rank;
    $all('[data-rank-filter]').forEach(function (chip) {
      chip.setAttribute('aria-pressed', String(chip.dataset.rankFilter === rank));
    });
    if (!silent) applyFilters();
  }

  function setElementFilter(element, silent) {
    state.filters.element = element;
    $all('[data-element-filter]').forEach(function (chip) {
      chip.setAttribute('aria-pressed', String(chip.dataset.elementFilter === element));
    });
    if (!silent) applyFilters();
  }

  function setRoleFilter(role, silent) {
    state.filters.role = role;
    $all('[data-class-filter]').forEach(function (chip) {
      chip.setAttribute('aria-pressed', String(chip.dataset.classFilter === role));
    });
    if (!silent) applyFilters();
  }

  function statusLabel(status) {
    if (status === 'selected') return 'Selected';
    if (status === 'wanted') return 'Wanted';
    if (status === 'unowned') return 'Unowned';
    return 'All agents';
  }

  function setStatusFilter(status, silent) {
    state.filters.status = status;
    $all('[data-status-filter]').forEach(function (chip) {
      chip.setAttribute('aria-pressed', String(chip.dataset.statusFilter === status));
    });
    if (!silent) applyFilters();
  }

  function clearFilters() {
    setRankFilter('all', true);
    setRoleFilter('all', true);
    setElementFilter('all', true);
    setStatusFilter('all', true);
    applyFilters();
  }

  /* ------------------------------------------------------------------ *
   * Data status
   * ------------------------------------------------------------------ */

  function updateDataStatus(overrideMessage) {
    if (!els.dataStatus) return;
    let text;

    if (overrideMessage) {
      text = overrideMessage;
    } else if (state.dataSource === 'network') {
      text = 'Live data · updated ' + timeAgo(state.dataTs) + ' · ' + state.roster.length + ' agents';
    } else if (state.dataSource === 'cache') {
      text = 'Cached data · updated ' + timeAgo(state.dataTs);
    } else if (state.dataSource === 'fallback') {
      text = 'Offline snapshot · generated ' + formatDate(state.dataTs) + ' · may be outdated';
    } else {
      text = 'Loading roster data…';
    }

    els.dataStatus.textContent = text;
    els.statusLine.classList.toggle('is-warning', state.dataSource === 'fallback' || state.stale);
  }

  function setRefreshBusy(busy) {
    if (!els.refresh) return;
    els.refresh.disabled = Boolean(busy);
    els.refresh.textContent = busy ? 'Refreshing…' : 'Refresh';
    els.refresh.setAttribute('aria-busy', String(Boolean(busy)));
  }

  function renderFatalError() {
    els.sections.replaceChildren();
    els.empty.hidden = true;
    els.status.hidden = true;
    els.panel.setAttribute('aria-busy', 'false');

    const box = document.createElement('div');
    box.className = 'fatal-error';
    const title = document.createElement('h2');
    title.textContent = 'Couldn’t load the roster';
    const copy = document.createElement('p');
    copy.textContent = 'The agent data could not be fetched. Check your connection and try again.';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn btn-primary';
    retry.textContent = 'Retry';
    retry.addEventListener('click', function () {
      void refreshRoster({ silent: false });
    });
    box.append(title, copy, retry);
    els.sections.append(box);

    els.ownedCount.textContent = '— / —';
    els.ownedPercent.textContent = '—';
    els.progress.setAttribute('aria-valuenow', '0');
    els.progressFill.style.width = '0%';
    els.selectAll.disabled = true;
    els.clearAll.disabled = true;
    els.savePng.disabled = true;
    updateDataStatus('Could not load roster data.');
    els.statusLine.classList.add('is-warning');
  }

  /* ------------------------------------------------------------------ *
   * PNG export
   * ------------------------------------------------------------------ */

  function getVisibleGroups() {
    return RANKS.map(function (rank) {
      return {
        rank: rank,
        agents: state.groups[rank].filter(function (agent) {
          return agentMatches(agent);
        })
      };
    }).filter(function (group) {
      return group.agents.length > 0;
    });
  }

  function loadCorsImage(url) {
    if (state.imagePromises.has(url)) return state.imagePromises.get(url);

    const promise = new Promise(function (resolve) {
      const img = new Image();
      let settled = false;
      let timer = 0;

      function finish(value) {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        state.resolvedImages.set(url, value);
        resolve(value);
      }

      img.crossOrigin = 'anonymous';
      img.onload = function () {
        finish(img.naturalWidth ? img : null);
      };
      img.onerror = function () {
        finish(null);
      };
      timer = window.setTimeout(function () {
        finish(null);
      }, IMAGE_TIMEOUT);
      img.src = url;
    });

    state.imagePromises.set(url, promise);
    return promise;
  }

  async function preloadImages(agents, onProgress) {
    const urls = Array.from(new Set(agents.map(function (agent) {
      return DATA.imageBase + agent.icon;
    })));
    const total = urls.length;
    let cursor = 0;
    let completed = 0;

    async function worker() {
      while (cursor < total) {
        const url = urls[cursor];
        cursor += 1;
        await loadCorsImage(url);
        completed += 1;
        if (typeof onProgress === 'function') onProgress(completed, total);
      }
    }

    const workers = [];
    const workerCount = Math.min(6, total);
    for (let index = 0; index < workerCount; index += 1) {
      workers.push(worker());
    }
    await Promise.all(workers);
  }

  function grayscaleImage(img, url) {
    if (state.grayCache.has(url)) return state.grayCache.get(url);
    try {
      const canvas = document.createElement('canvas');
      const width = img.naturalWidth || 142;
      const height = img.naturalHeight || 142;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0, width, height);
      const imageData = ctx.getImageData(0, 0, width, height);
      const pixels = imageData.data;
      for (let index = 0; index < pixels.length; index += 4) {
        const luminance = 0.2126 * pixels[index] +
          0.7152 * pixels[index + 1] +
          0.0722 * pixels[index + 2];
        const value = luminance * 0.5;
        pixels[index] = value;
        pixels[index + 1] = value;
        pixels[index + 2] = value;
      }
      ctx.putImageData(imageData, 0, 0);
      state.grayCache.set(url, canvas);
      return canvas;
    } catch (error) {
      console.warn('Could not desaturate a portrait for export:', error);
      return null;
    }
  }

  function roundRectPath(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, width, height, r);
      return;
    }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function drawSilhouette(ctx, x, y, size) {
    ctx.fillStyle = '#1d1d24';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#34343d';
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size * 0.4, size * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + size / 2, y + size * 0.98, size * 0.34, size * 0.28, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  function truncateText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let low = 0;
    let high = text.length;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      const candidate = text.slice(0, mid) + '…';
      if (ctx.measureText(candidate).width <= maxWidth) low = mid;
      else high = mid - 1;
    }
    return text.slice(0, low).trimEnd() + '…';
  }

  function filterSummaryText() {
    const parts = [];
    if (state.filters.rank !== 'all') parts.push(state.filters.rank + '-Rank');
    if (state.filters.role !== 'all') parts.push(state.filters.role + ' specialty');
    if (state.filters.element !== 'all') parts.push(elementLabel(state.filters.element));
    if (state.filters.status !== 'all') parts.push(statusLabel(state.filters.status));
    return parts.join(' · ');
  }

  function drawTapeFallback(ctx, x, y, size) {
    ctx.save();
    ctx.fillStyle = '#d9ff3f';
    roundRectPath(ctx, x, y, size, size, size * 0.22);
    ctx.fill();
    ctx.fillStyle = '#17171b';
    roundRectPath(ctx, x + size * 0.2, y + size * 0.3, size * 0.6, size * 0.28, size * 0.08);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + size * 0.35, y + size * 0.67, size * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + size * 0.65, y + size * 0.67, size * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawTapeIcon(ctx, x, y, size) {
    if (state.tapeImage && state.tapeImage.complete && state.tapeImage.naturalWidth) {
      ctx.drawImage(state.tapeImage, x, y, size, size);
      return;
    }
    drawTapeFallback(ctx, x, y, size);
  }

  function drawMindscapeBadge(ctx, level, x, y) {
    const text = 'M' + level;
    ctx.save();
    ctx.font = '700 9px ' + FONT_STACK;
    const width = Math.ceil(ctx.measureText(text).width) + 12;
    const height = 16;
    roundRectPath(ctx, x, y, width, height, 8);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.74)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, x + 6, y + 11);
    ctx.restore();
  }

  function drawWantBadge(ctx, right, y) {
    const iconSize = 16;
    const label = 'WANT';
    ctx.save();
    ctx.font = '800 11px ' + FONT_STACK;
    const labelWidth = ctx.measureText(label).width;
    const width = Math.ceil(4 + iconSize + 2 + labelWidth + 4);
    const height = 21;
    const x = right - width;
    roundRectPath(ctx, x, y, width, height, 10.5);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(217, 255, 63, 0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    drawTapeIcon(ctx, x + 4, y + (height - iconSize) / 2, iconSize);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#d9ff3f';
    ctx.fillText(label, x + 4 + iconSize + 2, y + 14.5);
    ctx.restore();
  }

  function drawExportCard(ctx, agent, x, y) {
    const size = EXPORT.card;
    const owned = state.owned.has(agent.id);
    const wanted = state.wanted.has(agent.id);
    const level = owned ? mindscapeLevel(agent.id) : 0;
    const url = DATA.imageBase + agent.icon;

    ctx.save();
    roundRectPath(ctx, x, y, size, size, EXPORT.radius);
    ctx.clip();
    ctx.fillStyle = '#17171b';
    ctx.fillRect(x, y, size, size);

    const image = state.resolvedImages.get(url) || null;
    if (image) {
      const source = owned ? image : grayscaleImage(image, url);
      if (source) ctx.drawImage(source, x, y, size, size);
      else drawSilhouette(ctx, x, y, size);
    } else {
      drawSilhouette(ctx, x, y, size);
    }

    const gradient = ctx.createLinearGradient(0, y + size - 40, 0, y + size);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.88)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y + size - 40, size, 40);

    ctx.fillStyle = owned ? '#ffffff' : '#c8c8d0';
    ctx.font = '600 12px ' + FONT_STACK;
    ctx.textAlign = 'left';
    const label = truncateText(ctx, agent.name, size - 14);
    ctx.fillText(label, x + 7, y + size - 9);

    if (owned && state.showMindscape) drawMindscapeBadge(ctx, level, x + 6, y + 6);
    if (wanted) drawWantBadge(ctx, x + size - 6, y + 6);

    ctx.restore();

    roundRectPath(ctx, x + 1, y + 1, size - 2, size - 2, EXPORT.radius - 1);
    ctx.lineWidth = owned ? 2.5 : 1.5;
    ctx.strokeStyle = owned
      ? (agent.rank === 'S' ? '#ffb700' : '#a855f7')
      : '#2a2a30';
    ctx.stroke();
  }

  function buildExportCanvas(groups) {
    const sectionsInput = groups || getVisibleGroups();
    const total = state.roster.length;
    let owned = 0;
    state.owned.forEach(function (id) {
      if (state.byId.has(id)) owned += 1;
    });
    const ownedPercent = percent(owned, total);

    const contentWidth = EXPORT.width - 2 * (EXPORT.inset + EXPORT.pad);
    const columns = Math.max(1, Math.floor((contentWidth + EXPORT.gap) / (EXPORT.card + EXPORT.gap)));
    const gridWidth = columns * EXPORT.card + (columns - 1) * EXPORT.gap;
    const gridX = EXPORT.inset + EXPORT.pad + (contentWidth - gridWidth) / 2;

    const sections = sectionsInput.map(function (group) {
      return {
        rank: group.rank,
        agents: group.agents,
        rows: Math.ceil(group.agents.length / columns)
      };
    });

    const sectionsHeight = sections.reduce(function (sum, section) {
      return sum + EXPORT.sectionH + section.rows * (EXPORT.card + EXPORT.gap);
    }, 0);
    const height = EXPORT.inset * 2 + EXPORT.pad * 2 + EXPORT.headerH + sectionsHeight + EXPORT.footerH;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(EXPORT.width * EXPORT.scale);
    canvas.height = Math.round(height * EXPORT.scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is unavailable');
    ctx.scale(EXPORT.scale, EXPORT.scale);
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#121214';
    ctx.fillRect(0, 0, EXPORT.width, height);

    roundRectPath(ctx, EXPORT.inset, EXPORT.inset, EXPORT.width - EXPORT.inset * 2, height - EXPORT.inset * 2, 18);
    ctx.fillStyle = '#1b1b1f';
    ctx.fill();
    ctx.strokeStyle = '#2c2c32';
    ctx.lineWidth = 1;
    ctx.stroke();

    const left = EXPORT.inset + EXPORT.pad;
    const right = left + contentWidth;
    let y = EXPORT.inset + EXPORT.pad;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#d9ff3f';
    ctx.font = '700 11px ' + FONT_STACK;
    ctx.fillText('ZENLESS ZONE ZERO', left, y + 12);

    ctx.fillStyle = '#f4f4f7';
    ctx.font = '700 30px ' + FONT_STACK;
    ctx.fillText('Agent Collection', left, y + 46);

    ctx.fillStyle = '#a3a3ad';
    ctx.font = '500 14px ' + FONT_STACK;
    ctx.fillText(owned + ' / ' + total + ' owned · ' + ownedPercent + '%', left, y + 72);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#85858f';
    ctx.font = '500 12px ' + FONT_STACK;
    ctx.fillText(formatDate(Date.now()), right, y + 18);
    const filterText = filterSummaryText();
    if (filterText) {
      ctx.fillStyle = '#d9ff3f';
      ctx.font = '600 12px ' + FONT_STACK;
      ctx.fillText('Filtered: ' + filterText, right, y + 40);
    }

    const barY = y + 88;
    roundRectPath(ctx, left, barY, contentWidth, 6, 3);
    ctx.fillStyle = '#26262c';
    ctx.fill();
    if (ownedPercent > 0) {
      roundRectPath(ctx, left, barY, Math.max(6, (contentWidth * ownedPercent) / 100), 6, 3);
      ctx.fillStyle = '#d9ff3f';
      ctx.fill();
    }

    y += EXPORT.headerH;

    sections.forEach(function (section) {
      const rankColor = section.rank === 'S' ? '#ffb700' : '#a855f7';
      ctx.textAlign = 'left';
      ctx.fillStyle = rankColor;
      ctx.font = '700 13px ' + FONT_STACK;
      ctx.fillText(section.rank + '-RANK', left, y + 18);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#85858f';
      ctx.font = '500 12px ' + FONT_STACK;
      ctx.fillText(String(section.agents.length), right, y + 18);

      ctx.strokeStyle = '#2a2a30';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, y + 30);
      ctx.lineTo(right, y + 30);
      ctx.stroke();

      y += EXPORT.sectionH;

      section.agents.forEach(function (agent, index) {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const x = gridX + column * (EXPORT.card + EXPORT.gap);
        const cardY = y + row * (EXPORT.card + EXPORT.gap);
        drawExportCard(ctx, agent, x, cardY);
      });

      y += section.rows * (EXPORT.card + EXPORT.gap);
    });

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6f6f7a';
    ctx.font = '500 11px ' + FONT_STACK;
    ctx.fillText('Data: ' + DATA.sourceName + ' · Not affiliated with HoYoverse', left, y + 24);
    ctx.textAlign = 'right';
    ctx.fillText('Generated with ZZZ Agent Collection', right, y + 24);

    return canvas;
  }

  function canvasToBlob(canvas) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (blob) resolve(blob);
        else reject(new Error('toBlob returned null'));
      }, 'image/png');
    });
  }

  function todayStamp() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return now.getFullYear() + '-' + month + '-' + day;
  }

  async function downloadCanvas(canvas) {
    const blob = await canvasToBlob(canvas);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'zzz-agents-' + todayStamp() + '.png';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 10000);
  }

  async function exportPng() {
    if (state.exporting || state.loading) return;
    const groups = getVisibleGroups();
    const agents = groups.flatMap(function (group) { return group.agents; });
    if (!agents.length) {
      toast('Nothing is visible. Clear the filters first.');
      return;
    }

    state.exporting = true;
    const label = els.savePng.textContent;
    els.savePng.disabled = true;

    try {
      await Promise.all([
        preloadImages(agents, function (done, total) {
          els.savePng.textContent = 'Saving… ' + done + '/' + total;
        }),
        ensureTapeImage()
      ]);
      const canvas = buildExportCanvas(groups);
      await downloadCanvas(canvas);
      toast('PNG saved.');
    } catch (error) {
      console.error('PNG export failed:', error);
      toast('Could not create the PNG. Please try again.');
    } finally {
      state.exporting = false;
      els.savePng.disabled = state.roster.length === 0;
      els.savePng.textContent = label;
    }
  }

  /* ------------------------------------------------------------------ *
   * Events / init
   * ------------------------------------------------------------------ */

  function cacheElements() {
    els.sections = $('#roster-sections');
    els.status = $('#roster-status');
    els.panel = $('#roster-panel');
    els.empty = $('#empty-state');
    els.emptyClearFilters = $('#empty-clear-filters');
    els.ownedCount = $('#owned-count');
    els.ownedPercent = $('#owned-percent');
    els.progress = $('#progress');
    els.progressFill = $('#progress-fill');
    els.showing = $('#showing-line');
    els.selectAll = $('#select-all');
    els.clearAll = $('#clear-all');
    els.toggleMindscape = $('#toggle-mindscape');
    els.savePng = $('#save-png');
    els.clearFilters = $('#clear-filters');
    els.importBanner = $('#import-banner');
    els.dataStatus = $('#data-status');
    els.statusLine = $('.status-line');
    els.refresh = $('#refresh');
    els.clearDialog = $('#clear-dialog');
    els.clearCopy = $('#clear-copy');
    els.toast = $('#toast');
    els.live = $('#live-region');
  }

  function bindEvents() {
    els.sections.addEventListener('click', function (event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      const stepButton = target.closest('[data-mindscape-delta]');
      if (stepButton && els.sections.contains(stepButton)) {
        const wrap = stepButton.closest('.agent-card-wrap');
        if (wrap) adjustMindscape(wrap.dataset.id, Number(stepButton.dataset.mindscapeDelta));
        return;
      }

      const card = target.closest('.agent-card');
      if (card && els.sections.contains(card)) {
        const wrap = card.closest('.agent-card-wrap');
        const id = wrap ? wrap.dataset.id : card.dataset.id;
        if (suppressClickId === id && Date.now() < suppressClickUntil) {
          suppressClickId = '';
          suppressClickUntil = 0;
          return;
        }
        toggleOwned(id);
      }
    });

    els.sections.addEventListener('contextmenu', function (event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (target.closest('.mindscape-stepper')) return;
      const wrap = target.closest('.agent-card-wrap');
      if (!wrap || !els.sections.contains(wrap)) return;
      event.preventDefault();
      suppressClickId = wrap.dataset.id;
      suppressClickUntil = Date.now() + 600;
      toggleWanted(wrap.dataset.id);
    });

    els.selectAll.addEventListener('click', selectAllOwned);
    els.clearAll.addEventListener('click', openClearDialog);
    els.toggleMindscape.addEventListener('click', toggleMindscapeVisible);
    els.savePng.addEventListener('click', function () {
      void exportPng();
    });

    $all('[data-rank-filter]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        setRankFilter(chip.dataset.rankFilter);
      });
    });

    $all('[data-element-filter]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        setElementFilter(chip.dataset.elementFilter);
      });
    });

    $all('[data-class-filter]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        setRoleFilter(chip.dataset.classFilter);
      });
    });

    $all('[data-status-filter]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        setStatusFilter(chip.dataset.statusFilter);
      });
    });

    els.clearFilters.addEventListener('click', clearFilters);
    els.emptyClearFilters.addEventListener('click', clearFilters);

    els.importBanner.addEventListener('click', function (event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (target.closest('[data-import-dismiss]')) els.importBanner.hidden = true;
    });

    els.clearDialog.addEventListener('close', function () {
      if (els.clearDialog.returnValue === 'confirm') clearChecklist();
    });

    els.refresh.addEventListener('click', function () {
      void refreshRoster({ silent: false });
    });

    window.addEventListener('storage', function (event) {
      if (event.key !== OWNED_KEY && event.key !== WANTED_KEY &&
        event.key !== MINDSCAPE_KEY && event.key !== SHOW_MINDSCAPE_KEY && event.key !== null) {
        return;
      }
      state.owned = readStoredOwned();
      state.wanted = readStoredWanted();
      state.mindscape = readStoredMindscape();
      state.showMindscape = readStoredShowMindscape();
      pruneState();
      syncMindscapeToggle();
      refreshAllCards();
      applyFilters();
    });
  }

  function init() {
    cacheElements();
    state.owned = readStoredOwned();
    state.wanted = readStoredWanted();
    state.mindscape = readStoredMindscape();
    state.showMindscape = readStoredShowMindscape();

    bindEvents();
    syncMindscapeToggle();
    renderSkeleton();
    updateDataStatus();
    retireLegacyShareHash();
    void ensureTapeImage();
    void initRoster();
  }

  /**
   * Share links were removed. Old #owned= bookmarks are no longer imported:
   * strip the payload from the URL and explain once, without touching the local checklist.
   */
  function retireLegacyShareHash() {
    if (!/^#owned=/.test(window.location.hash)) return;
    try {
      window.history.replaceState(null, '', window.location.href.split('#')[0]);
    } catch (error) {
      /* Some file:// contexts disallow replaceState; the hash is harmless once sharing is off. */
    }
    if (els.importBanner) els.importBanner.hidden = false;
  }

  /* A tiny test hook used by the headless verification pass. */
  window.__zzzDebug = {
    getState: function () {
      return {
        roster: state.roster.slice(),
        owned: Array.from(state.owned),
        wanted: Array.from(state.wanted),
        mindscape: Object.fromEntries(state.mindscape),
        showMindscape: state.showMindscape,
        filters: Object.assign({}, state.filters),
        source: state.dataSource,
        loading: state.loading,
        ownedCount: Array.from(state.owned).filter(function (id) {
          return state.byId.has(id);
        }).length
      };
    },
    prepareExportCanvas: async function () {
      const groups = getVisibleGroups();
      await Promise.all([
        preloadImages(groups.flatMap(function (group) { return group.agents; })),
        ensureTapeImage()
      ]);
      return buildExportCanvas(groups);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
