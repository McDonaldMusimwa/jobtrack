import enum


class JobStatus(str, enum.Enum):
    BACKLOG = "Backlog"
    TODO = "Todo"
    IN_PROGRESS = "In Progress"
    BLOCKED = "Blocked"
    IN_REVIEW = "In Review"
    DONE = "Done"
    CANCELLED = "Cancelled"


class PriorityLevel(str, enum.Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"
    CRITICAL = "Critical"


class ImpactLevel(str, enum.Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"


class JobType(str, enum.Enum):
    FEATURE = "Feature"
    BUG = "Bug"
    TASK = "Task"
    RESEARCH = "Research"
    SPIKE = "Spike"
