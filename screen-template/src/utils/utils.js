export function FontChart(fontSize) {
    var whei = document.body.clientWidth
    return (whei / 22) * fontSize / 100
}

export function GetRandomNum(Min, Max) {
    var Range = Max - Min;
    var Rand = Math.random();
    return (Min + Math.round(Rand * Range));
}
