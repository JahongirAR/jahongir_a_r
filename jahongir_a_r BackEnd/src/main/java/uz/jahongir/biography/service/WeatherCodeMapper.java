package uz.jahongir.biography.service;

public final class WeatherCodeMapper {

    private WeatherCodeMapper() {
    }

    public static Condition map(int code) {
        return switch (code) {
            case 0, 1 -> new Condition("clear", "moderate");
            case 2, 3 -> new Condition("cloudy", "moderate");
            case 45, 48 -> new Condition("fog", "moderate");
            case 51, 56, 61, 80 -> new Condition("rain", "light");
            case 71, 77, 85 -> new Condition("snow", "light");
            case 53, 63, 66, 81 -> new Condition("rain", "moderate");
            case 55, 57, 65, 67, 82 -> new Condition("rain", "heavy");
            case 73 -> new Condition("snow", "moderate");
            case 75, 86 -> new Condition("snow", "heavy");
            case 95 -> new Condition("storm", "moderate");
            case 96, 99 -> new Condition("storm", "heavy");
            default -> throw new IllegalArgumentException("Qo‘llab-quvvatlanmaydigan ob-havo kodi: " + code);
        };
    }

    public record Condition(String effect, String intensity) {
    }
}