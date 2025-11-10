var currentTestId = '';
var currentParameterId = '';
var currentTestMethodId = '';
var currentParameterName = '';
var currentParameterUcTypeBList = [];
var currentParameterList = [];
var parameterDeleteArray = [];
var elementToDelete = $('#sampleDiv');

$('#allTestsTable').empty();
var innerHtml = '';
$.each(recordList, function(i, val){
    innerHtml += '<tr>' + 
    '<td class="itemNum"><a href="javascript:void(0);" class="selectTestBtn" id="'+ val.id + '">' + val.name + '</a></td>' + 
    '<td>' + val.description + '</td>' + 
    '</tr>';
});
$('#allTestsTable').append(innerHtml);
JSUTIL.reinitializeDataTable();

$(document).ready(function(){
    $(".select2").select2();
    $('#allTestAndParametersPanel').show();
    $('.newTestBtn').on('click', function() {
        $('#newTestPanel').show();
        $('#allTestAndParametersPanel').hide();
        $('#editTestPanel').hide();
        $('#newParameterPanel').hide();
    });
    $('#allTestsTable').on('click', '.selectTestBtn', function() {
        var currentId = $(this).attr('id');
        currentTestId = currentId;
        $.each(recordList, function(i, val) {
            if(currentId.indexOf(val.id) >= 0) {
                console.log(val);
                $('#editTestTitle').text(val.name);
                $('.editTestInput[name="name"]').val(val.name);
                $('.editTestInput[name="description"]').val(val.description);
                if(val.jobCardReportFormat != ''){
                    $('.editTestInput[name="jobCardReportFormat"]').val(val.jobCardReportFormat);
                }
                if(val.analysisReportFormat != ''){
                    $('.editTestInput[name="analysisReportFormat"]').val(val.analysisReportFormat);
                }
                if(val.dataSheetFormat != ''){ 
                    $('.editTestInput[name="dataSheetFormat"]').val(val.dataSheetFormat);
                }
                if(val.fieldDataSheetFormat != ''){ 
                    $('.editTestInput[name="fieldDataSheetFormat"]').val(val.fieldDataSheetFormat);
                }
                $('.editTestInput[name="numberOfReadings"]').val(val.numberOfReadings);
                $('.editTestInput[name="price"]').val(val.price);
                var postUrl = JSUTIL.getUrl('/lb/services/service_parameters?serviceId=' + currentTestId);
                JSUTIL.callAJAXGet(postUrl, selectServiceCallback);
                return;
            }
        });
        $('#editTestPanel').show();
        $('#newTestPanel').hide();
        $('#allTestAndParametersPanel').hide();
    });
}); 
function selectServiceCallback(objList) {
    console.log(objList);
    $("#allTestParameterTable").empty();
    var innerHtml = '';
    currentParameterList = objList;
    $.each(objList, function(i, val) {
        var pNumber = '';
        if(val.number) { pNumber += '(' + val.number + ')'; }
        innerHtml += '<tr>' +
                        '<td><button type="button" class="btn btn-outline btn-danger deleteTrSelect deleteParameterSelect" name="' + val.id + '"><i class="fa fa-trash "></i></button>' +
                        '<button type="button" class="btn btn-outline btn-warning deleteTrSelect editParameterSelect" style="margin-left: 5px;" name="' + val.id + '"><i class="fa fa-pencil "></i></button>' + 
                        '<button type="button" class="btn btn-sm btn-outline btn-success measureOfUncertainityBtn" style="margin-left: 5px;padding-top: 2px;padding-bottom: 2px;" name="' + val.id + '"><i class="fa fa-flask"></i> MU</button>' +
                        '<button type="button" class="btn btn-sm btn-outline btn-success parameterTestMethodsBtn" style="margin-left: 5px;padding-top: 2px;padding-bottom: 2px;" name="' + val.id + '">Test Methods</button></td>' + 
                        '<td>' + val.name + ' ' + pNumber + '</td>' +
                        '<td>' + val.type + '</td>' +
                        '<td>' + val.unit + '</td>' +
                        '<td>' + val.specification + '</td>' +
                        '<td>' + val.samplingMethod + '</td>' +
                        '<td>' + val.measureOfUncertainity + '</td>' +
                        '<td>' + Number(val.numberOfReadings) + '</td>' +
                        '<td>' + val.price + '</td>' +
                        '<td>' + val.sequence + '</td>' +
                    '</tr>';
    });
    $("#allTestParameterTable").append(innerHtml);
}