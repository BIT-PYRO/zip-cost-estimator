export function getShippingEstimate(zip) {

    if (zip.startsWith("1"))
        return 50;

    if (zip.startsWith("2"))
        return 80;

    if (zip.startsWith("3"))
        return 120;

    return 150;
}